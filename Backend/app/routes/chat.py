import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_, select, update
from sqlalchemy.orm import Session

from app.database import SessionLocal, get_db
from app.models.chat import ChatConversation, ChatMessage, ChatProject
from app.models.user import User
from app.routes.auth import get_current_user
from app.schemas.chat import (
    ChatConversationCreate,
    ChatConversationDetail,
    ChatConversationSummary,
    ChatConversationUpdate,
    ChatMessageResponse,
    ChatProjectCreate,
    ChatProjectResponse,
    ChatProjectUpdate,
    ChatSendRequest,
)
from app.services.ai_service import (
    AITutorServiceError,
    ai_rate_limiter,
    build_system_prompt,
    create_chat_completion,
    stream_chat_completion,
)

router = APIRouter(prefix="/api/ai-tutor", tags=["AI Tutor"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _derive_title(text: str) -> str:
    cleaned = " ".join((text or "").strip().split())
    if not cleaned:
        return "New Chat"
    return cleaned[:56] + ("..." if len(cleaned) > 56 else "")


def _get_owned_project(db: Session, user_id: int, project_id: int) -> ChatProject:
    project = db.scalar(
        select(ChatProject).where(
            ChatProject.id == project_id,
            ChatProject.user_id == user_id,
        )
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    return project


def _get_owned_conversation(
    db: Session, user_id: int, conversation_id: int
) -> ChatConversation:
    conv = db.scalar(
        select(ChatConversation).where(
            ChatConversation.id == conversation_id,
            ChatConversation.user_id == user_id,
        )
    )
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return conv


def _serialize_project(project: ChatProject, count: int) -> ChatProjectResponse:
    return ChatProjectResponse(
        id=project.id,
        user_id=project.user_id,
        name=project.name,
        subject_slug=project.subject_slug,
        description=project.description,
        conversation_count=count,
        created_at=project.created_at,
        updated_at=project.updated_at,
    )


def _serialize_conv(conv: ChatConversation, count: int) -> ChatConversationSummary:
    return ChatConversationSummary(
        id=conv.id,
        user_id=conv.user_id,
        project_id=conv.project_id,
        category=conv.category,  # type: ignore[arg-type]
        title=conv.title,
        subject_slug=conv.subject_slug,
        is_pinned=conv.is_pinned,
        message_count=count,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
    )


# ---------------------------------------------------------------------------
# Projects
# ---------------------------------------------------------------------------

@router.get("/projects", response_model=list[ChatProjectResponse])
def list_projects(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    counts_rows = db.execute(
        select(ChatConversation.project_id, func.count(ChatConversation.id))
        .where(
            ChatConversation.user_id == user.id,
            ChatConversation.category == "PROJECT",
            ChatConversation.project_id.is_not(None),
        )
        .group_by(ChatConversation.project_id)
    ).all()
    counts = {pid: cnt for pid, cnt in counts_rows}

    projects = db.scalars(
        select(ChatProject)
        .where(ChatProject.user_id == user.id)
        .order_by(ChatProject.updated_at.desc(), ChatProject.id.desc())
    ).all()

    return [_serialize_project(p, counts.get(p.id, 0)) for p in projects]


@router.post("/projects", response_model=ChatProjectResponse, status_code=201)
def create_project(
    data: ChatProjectCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    name = data.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Project name cannot be empty.")

    project = ChatProject(
        user_id=user.id,
        name=name,
        subject_slug=(data.subject_slug or "").strip().lower() or None,
        description=(data.description or "").strip() or None,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return _serialize_project(project, 0)


@router.patch("/projects/{project_id}", response_model=ChatProjectResponse)
def update_project(
    project_id: int,
    data: ChatProjectUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = _get_owned_project(db, user.id, project_id)
    if data.name is not None:
        cleaned = data.name.strip()
        if not cleaned:
            raise HTTPException(status_code=400, detail="Project name cannot be empty.")
        project.name = cleaned
    if data.description is not None:
        project.description = data.description.strip() or None
    project.updated_at = _utcnow()
    db.commit()
    db.refresh(project)

    count = db.scalar(
        select(func.count(ChatConversation.id)).where(
            ChatConversation.user_id == user.id,
            ChatConversation.project_id == project.id,
        )
    ) or 0
    return _serialize_project(project, count)


@router.delete("/projects/{project_id}")
def delete_project(
    project_id: int,
    mode: str = Query(default="move", pattern="^(move|delete)$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = _get_owned_project(db, user.id, project_id)
    if mode == "delete":
        convs = db.scalars(
            select(ChatConversation).where(
                ChatConversation.user_id == user.id,
                ChatConversation.project_id == project.id,
            )
        ).all()
        for c in convs:
            db.delete(c)
    else:
        db.execute(
            update(ChatConversation)
            .where(
                ChatConversation.user_id == user.id,
                ChatConversation.project_id == project.id,
            )
            .values(category="NORMAL", project_id=None, subject_slug=None)
        )

    db.delete(project)
    db.commit()
    return {"message": "Project deleted.", "mode": mode}


# ---------------------------------------------------------------------------
# Conversations
# ---------------------------------------------------------------------------

@router.get("/conversations", response_model=list[ChatConversationSummary])
def list_conversations(
    q: str = Query(default="", max_length=200),
    category: str | None = Query(default=None, pattern="^(NORMAL|PROJECT)$"),
    project_id: int | None = Query(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(ChatConversation).where(ChatConversation.user_id == user.id)
    if category:
        stmt = stmt.where(ChatConversation.category == category)
    if project_id is not None:
        stmt = stmt.where(ChatConversation.project_id == project_id)

    search = q.strip()
    if search:
        like_term = f"%{search}%"
        msg_sub = (
            select(ChatMessage.conversation_id)
            .where(
                ChatMessage.user_id == user.id,
                ChatMessage.content.ilike(like_term),
            )
        )
        stmt = stmt.where(
            or_(
                ChatConversation.title.ilike(like_term),
                ChatConversation.id.in_(msg_sub),
            )
        )

    stmt = stmt.order_by(
        ChatConversation.is_pinned.desc(),
        ChatConversation.updated_at.desc(),
        ChatConversation.id.desc(),
    )
    convs = db.scalars(stmt).all()

    conv_ids = [c.id for c in convs]
    counts: dict[int, int] = {}
    if conv_ids:
        rows = db.execute(
            select(ChatMessage.conversation_id, func.count(ChatMessage.id))
            .where(
                ChatMessage.user_id == user.id,
                ChatMessage.conversation_id.in_(conv_ids),
            )
            .group_by(ChatMessage.conversation_id)
        ).all()
        counts = {cid: cnt for cid, cnt in rows}

    return [_serialize_conv(c, counts.get(c.id, 0)) for c in convs]


@router.post("/conversations", response_model=ChatConversationDetail, status_code=201)
def create_conversation(
    data: ChatConversationCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = data.category
    project_id = None
    subject_slug = None

    if category == "PROJECT":
        if data.project_id is None:
            raise HTTPException(
                status_code=400, detail="Please select a project for a Project Chat."
            )
        project = _get_owned_project(db, user.id, data.project_id)
        project_id = project.id
        subject_slug = (data.subject_slug or project.subject_slug or "").strip().lower() or None

    conv = ChatConversation(
        user_id=user.id,
        category=category,
        project_id=project_id,
        title=(data.title or "").strip() or "New Chat",
        subject_slug=subject_slug,
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return ChatConversationDetail(
        **_serialize_conv(conv, 0).model_dump(),
        messages=[],
    )


@router.get("/conversations/{conversation_id}", response_model=ChatConversationDetail)
def get_conversation(
    conversation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, user.id, conversation_id)
    messages = db.scalars(
        select(ChatMessage)
        .where(
            ChatMessage.conversation_id == conv.id,
            ChatMessage.user_id == user.id,
        )
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    ).all()
    return ChatConversationDetail(
        **_serialize_conv(conv, len(messages)).model_dump(),
        messages=[ChatMessageResponse.model_validate(m) for m in messages],
    )


@router.patch("/conversations/{conversation_id}", response_model=ChatConversationSummary)
def update_conversation(
    conversation_id: int,
    data: ChatConversationUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, user.id, conversation_id)
    if data.title is not None:
        cleaned = data.title.strip()
        if not cleaned:
            raise HTTPException(status_code=400, detail="Title cannot be empty.")
        conv.title = cleaned
    if data.is_pinned is not None:
        conv.is_pinned = data.is_pinned
    if data.category == "NORMAL":
        conv.category = "NORMAL"
        conv.project_id = None
        conv.subject_slug = None
    elif data.category == "PROJECT" and data.project_id is not None:
        project = _get_owned_project(db, user.id, data.project_id)
        conv.category = "PROJECT"
        conv.project_id = project.id
        conv.subject_slug = project.subject_slug

    conv.updated_at = _utcnow()
    db.commit()
    db.refresh(conv)

    count = db.scalar(
        select(func.count(ChatMessage.id)).where(
            ChatMessage.conversation_id == conv.id,
            ChatMessage.user_id == user.id,
        )
    ) or 0
    return _serialize_conv(conv, count)


@router.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, user.id, conversation_id)
    db.delete(conv)
    db.commit()
    return {"message": "Conversation deleted."}


@router.delete("/conversations/{conversation_id}/messages")
def clear_conversation_messages(
    conversation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, user.id, conversation_id)
    msgs = db.scalars(
        select(ChatMessage).where(
            ChatMessage.conversation_id == conv.id,
            ChatMessage.user_id == user.id,
        )
    ).all()
    for m in msgs:
        db.delete(m)
    conv.updated_at = _utcnow()
    db.commit()
    return {"message": "Conversation cleared."}


# ---------------------------------------------------------------------------
# Chat Execution (Context-Isolated)
# ---------------------------------------------------------------------------

def _prepare_chat_turn(db: Session, user: User, data: ChatSendRequest):
    user_text = data.message.strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="Please enter a message.")

    try:
        ai_rate_limiter.check(user.id)
    except AITutorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    project: ChatProject | None = None
    if data.conversation_id is not None:
        conv = _get_owned_conversation(db, user.id, data.conversation_id)
        if conv.category == "PROJECT" and conv.project_id is not None:
            project = db.scalar(
                select(ChatProject).where(
                    ChatProject.id == conv.project_id,
                    ChatProject.user_id == user.id,
                )
            )
    else:
        category = data.category
        project_id = None
        subject_slug = None
        if category == "PROJECT" and data.project_id is not None:
            project = _get_owned_project(db, user.id, data.project_id)
            project_id = project.id
            subject_slug = (data.subject_slug or project.subject_slug or "").strip().lower() or None
        else:
            category = "NORMAL"

        conv = ChatConversation(
            user_id=user.id,
            category=category,
            project_id=project_id,
            subject_slug=subject_slug,
            title=_derive_title(user_text),
        )
        db.add(conv)
        db.flush()

    existing_messages = db.scalars(
        select(ChatMessage)
        .where(
            ChatMessage.conversation_id == conv.id,
            ChatMessage.user_id == user.id,
        )
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    ).all()

    if len(existing_messages) == 0 and conv.title in {"New Chat", "Untitled Chat"}:
        conv.title = _derive_title(user_text)

    user_msg = ChatMessage(
        conversation_id=conv.id,
        user_id=user.id,
        role="user",
        content=user_text,
    )
    db.add(user_msg)
    conv.updated_at = _utcnow()
    db.commit()
    db.refresh(conv)
    db.refresh(user_msg)

    # Strictly enforce context isolation:
    # NORMAL chats never receive project/subject context.
    if conv.category == "PROJECT":
        sys_prompt = build_system_prompt(
            category="PROJECT",
            project_name=project.name if project else None,
            subject_slug=conv.subject_slug or (project.subject_slug if project else None),
            topic_name=data.topic_name,
        )
    else:
        sys_prompt = build_system_prompt(category="NORMAL")

    llm_messages: list[dict[str, str]] = [{"role": "system", "content": sys_prompt}]
    # Keep the last 24 messages for context efficiency and accuracy.
    for m in existing_messages[-24:]:
        llm_messages.append({"role": m.role, "content": m.content})
    llm_messages.append({"role": "user", "content": user_text})

    return conv, user_msg, llm_messages


@router.post("/chat/stream")
def chat_stream(
    data: ChatSendRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv, user_msg, llm_messages = _prepare_chat_turn(db, user, data)
    conv_id = conv.id
    conv_title = conv.title
    conv_category = conv.category
    conv_project_id = conv.project_id
    conv_subject_slug = conv.subject_slug
    user_id = user.id
    user_msg_payload = ChatMessageResponse.model_validate(user_msg).model_dump(mode="json")

    def event_generator():
        yield (
            "data: "
            + json.dumps(
                {
                    "type": "meta",
                    "conversation_id": conv_id,
                    "title": conv_title,
                    "category": conv_category,
                    "project_id": conv_project_id,
                    "subject_slug": conv_subject_slug,
                    "user_message": user_msg_payload,
                }
            )
            + "\n\n"
        )

        collected: list[str] = []
        try:
            for token in stream_chat_completion(llm_messages):
                collected.append(token)
                yield (
                    "data: "
                    + json.dumps({"type": "chunk", "content": token})
                    + "\n\n"
                )
        except AITutorServiceError as exc:
            yield (
                "data: "
                + json.dumps({"type": "error", "message": exc.message})
                + "\n\n"
            )
            return
        except Exception:
            yield (
                "data: "
                + json.dumps(
                    {
                        "type": "error",
                        "message": "The response was interrupted. Please try sending your message again.",
                    }
                )
                + "\n\n"
            )
            return

        full_text = "".join(collected).strip()
        if not full_text:
            yield (
                "data: "
                + json.dumps(
                    {
                        "type": "error",
                        "message": "I couldn't generate a response for that prompt. Please try rephrasing.",
                    }
                )
                + "\n\n"
            )
            return

        persist_db = SessionLocal()
        try:
            assistant_msg = ChatMessage(
                conversation_id=conv_id,
                user_id=user_id,
                role="assistant",
                content=full_text,
            )
            persist_db.add(assistant_msg)
            persist_db.execute(
                update(ChatConversation)
                .where(
                    ChatConversation.id == conv_id,
                    ChatConversation.user_id == user_id,
                )
                .values(updated_at=_utcnow())
            )
            persist_db.commit()
            persist_db.refresh(assistant_msg)
            assistant_payload = ChatMessageResponse.model_validate(
                assistant_msg
            ).model_dump(mode="json")
        finally:
            persist_db.close()

        yield (
            "data: "
            + json.dumps(
                {
                    "type": "done",
                    "conversation_id": conv_id,
                    "title": conv_title,
                    "assistant_message": assistant_payload,
                }
            )
            + "\n\n"
        )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/chat")
def chat_non_stream(
    data: ChatSendRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv, user_msg, llm_messages = _prepare_chat_turn(db, user, data)
    try:
        reply_text = create_chat_completion(llm_messages)
    except AITutorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    if not reply_text:
        raise HTTPException(
            status_code=502,
            detail="Could not generate a response. Please try again.",
        )

    assistant_msg = ChatMessage(
        conversation_id=conv.id,
        user_id=user.id,
        role="assistant",
        content=reply_text,
    )
    db.add(assistant_msg)
    conv.updated_at = _utcnow()
    db.commit()
    db.refresh(assistant_msg)

    return {
        "conversation_id": conv.id,
        "title": conv.title,
        "user_message": ChatMessageResponse.model_validate(user_msg),
        "assistant_message": ChatMessageResponse.model_validate(assistant_msg),
    }
