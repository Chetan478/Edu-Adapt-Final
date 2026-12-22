from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse, PlainTextResponse
from sqlalchemy import func, or_, select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.resource import ResourceFolder, ResourceItem
from app.models.user import User
from app.routes.auth import get_current_user
from app.schemas.resource import (
    BulkResourceAction,
    GeneratedNoteCreate,
    ResourceFolderCreate,
    ResourceFolderResponse,
    ResourceFolderUpdate,
    ResourceItemResponse,
    ResourceItemUpdate,
)
from app.services.ai_service import AITutorServiceError, ai_rate_limiter, generate_study_notes
from app.services.storage_service import (
    delete_stored_file,
    get_existing_file_path,
    save_note_markdown,
    save_upload_file,
    validate_subject_slug,
)

router = APIRouter(prefix="/api/resources", tags=["Subject Resources"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _get_owned_folder(
    db: Session, user_id: int, folder_id: int, subject_slug: str | None = None
) -> ResourceFolder:
    stmt = select(ResourceFolder).where(
        ResourceFolder.id == folder_id,
        ResourceFolder.user_id == user_id,
    )
    if subject_slug is not None:
        stmt = stmt.where(ResourceFolder.subject_slug == subject_slug)
    folder = db.scalar(stmt)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found in this subject.")
    return folder


def _get_owned_resource(db: Session, user_id: int, resource_id: int) -> ResourceItem:
    item = db.scalar(
        select(ResourceItem).where(
            ResourceItem.id == resource_id,
            ResourceItem.user_id == user_id,
        )
    )
    if not item:
        raise HTTPException(status_code=404, detail="Resource not found.")
    return item


# ---------------------------------------------------------------------------
# Folder Management (Subject-Isolated)
# ---------------------------------------------------------------------------

@router.get("/{subject_slug}/folders", response_model=list[ResourceFolderResponse])
def list_folders(
    subject_slug: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    counts_rows = db.execute(
        select(ResourceItem.folder_id, func.count(ResourceItem.id))
        .where(
            ResourceItem.user_id == user.id,
            ResourceItem.subject_slug == clean_slug,
            ResourceItem.folder_id.is_not(None),
        )
        .group_by(ResourceItem.folder_id)
    ).all()
    counts = {fid: cnt for fid, cnt in counts_rows}

    folders = db.scalars(
        select(ResourceFolder)
        .where(
            ResourceFolder.user_id == user.id,
            ResourceFolder.subject_slug == clean_slug,
        )
        .order_by(ResourceFolder.name.asc())
    ).all()

    return [
        ResourceFolderResponse(
            id=f.id,
            subject_slug=f.subject_slug,
            name=f.name,
            item_count=counts.get(f.id, 0),
            created_at=f.created_at,
        )
        for f in folders
    ]


@router.post("/{subject_slug}/folders", response_model=ResourceFolderResponse, status_code=201)
def create_folder(
    subject_slug: str,
    data: ResourceFolderCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    name = data.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Folder name cannot be empty.")

    existing = db.scalar(
        select(ResourceFolder).where(
            ResourceFolder.user_id == user.id,
            ResourceFolder.subject_slug == clean_slug,
            func.lower(ResourceFolder.name) == name.lower(),
        )
    )
    if existing:
        raise HTTPException(status_code=409, detail="A folder with that name already exists in this subject.")

    folder = ResourceFolder(user_id=user.id, subject_slug=clean_slug, name=name)
    db.add(folder)
    db.commit()
    db.refresh(folder)
    return ResourceFolderResponse(
        id=folder.id,
        subject_slug=folder.subject_slug,
        name=folder.name,
        item_count=0,
        created_at=folder.created_at,
    )


@router.patch("/folders/{folder_id}", response_model=ResourceFolderResponse)
def rename_folder(
    folder_id: int,
    data: ResourceFolderUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    folder = _get_owned_folder(db, user.id, folder_id)
    name = data.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Folder name cannot be empty.")
    folder.name = name
    db.commit()
    db.refresh(folder)

    cnt = db.scalar(
        select(func.count(ResourceItem.id)).where(
            ResourceItem.user_id == user.id,
            ResourceItem.folder_id == folder.id,
        )
    ) or 0
    return ResourceFolderResponse(
        id=folder.id,
        subject_slug=folder.subject_slug,
        name=folder.name,
        item_count=cnt,
        created_at=folder.created_at,
    )


@router.delete("/folders/{folder_id}")
def delete_folder(
    folder_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    folder = _get_owned_folder(db, user.id, folder_id)
    # Move items inside back to root folder (folder_id = None) safely
    db.execute(
        update(ResourceItem)
        .where(
            ResourceItem.user_id == user.id,
            ResourceItem.folder_id == folder.id,
        )
        .values(folder_id=None)
    )
    db.delete(folder)
    db.commit()
    return {"message": "Folder deleted. Files were moved to the root view."}


# ---------------------------------------------------------------------------
# Resource Listing, Upload & AI Notes Generation (Subject-Isolated)
# ---------------------------------------------------------------------------

@router.get("/{subject_slug}", response_model=list[ResourceItemResponse])
def list_resources(
    subject_slug: str,
    type: str | None = Query(default=None, pattern="^(GENERATED_NOTE|UPLOADED_MATERIAL)$"),
    q: str = Query(default="", max_length=200),
    file_type: str | None = Query(default=None, max_length=20),
    topic: str | None = Query(default=None, max_length=200),
    folder_id: int | None = Query(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    stmt = select(ResourceItem).where(
        ResourceItem.user_id == user.id,
        ResourceItem.subject_slug == clean_slug,
    )
    if type:
        stmt = stmt.where(ResourceItem.resource_type == type)
    if file_type and file_type.upper() != "ALL":
        stmt = stmt.where(func.upper(ResourceItem.file_type) == file_type.upper())
    if topic and topic.lower() != "all":
        stmt = stmt.where(ResourceItem.topic_name == topic)
    if folder_id is not None:
        if folder_id == 0:
            stmt = stmt.where(ResourceItem.folder_id.is_(None))
        else:
            stmt = stmt.where(ResourceItem.folder_id == folder_id)

    search = q.strip()
    if search:
        like_term = f"%{search}%"
        stmt = stmt.where(
            or_(
                ResourceItem.title.ilike(like_term),
                ResourceItem.original_filename.ilike(like_term),
                ResourceItem.topic_name.ilike(like_term),
            )
        )

    items = db.scalars(
        stmt.order_by(ResourceItem.updated_at.desc(), ResourceItem.id.desc())
    ).all()
    return [ResourceItemResponse.model_validate(i) for i in items]


@router.post("/{subject_slug}/upload", response_model=list[ResourceItemResponse], status_code=201)
async def upload_materials(
    subject_slug: str,
    files: list[UploadFile] = File(...),
    topic_name: str | None = Form(default=None),
    folder_id: int | None = Form(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    if not files:
        raise HTTPException(status_code=400, detail="Please choose at least one file to upload.")

    verified_folder_id = None
    if folder_id is not None and folder_id > 0:
        folder = _get_owned_folder(db, user.id, folder_id, clean_slug)
        verified_folder_id = folder.id

    created_items: list[ResourceItem] = []
    saved_paths: list[str] = []
    try:
        for upload in files:
            meta = await save_upload_file(upload, user.id, clean_slug)
            saved_paths.append(meta["storage_path"])
            item = ResourceItem(
                user_id=user.id,
                subject_slug=clean_slug,
                title=meta["title"],
                original_filename=meta["original_filename"],
                resource_type="UPLOADED_MATERIAL",
                file_type=meta["file_type"],
                file_size=meta["file_size"],
                storage_path=meta["storage_path"],
                mime_type=meta["mime_type"],
                topic_name=(topic_name or "").strip() or None,
                folder_id=verified_folder_id,
            )
            db.add(item)
            created_items.append(item)

        db.commit()
        for item in created_items:
            db.refresh(item)
    except Exception:
        db.rollback()
        for sp in saved_paths:
            delete_stored_file(sp)
        raise

    return [ResourceItemResponse.model_validate(i) for i in created_items]


@router.post("/{subject_slug}/notes", response_model=ResourceItemResponse, status_code=201)
def create_generated_note(
    subject_slug: str,
    data: GeneratedNoteCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    verified_folder_id = None
    if data.folder_id is not None and data.folder_id > 0:
        folder = _get_owned_folder(db, user.id, data.folder_id, clean_slug)
        verified_folder_id = folder.id

    content = (data.content_text or "").strip()
    if data.use_ai or not content:
        try:
            ai_rate_limiter.check(user.id)
            content = generate_study_notes(clean_slug, data.topic_name.strip(), data.instructions)
        except AITutorServiceError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message)

    if not content:
        raise HTTPException(status_code=502, detail="Could not generate study notes. Please try again.")

    meta = save_note_markdown(user.id, clean_slug, data.title.strip(), content)
    item = ResourceItem(
        user_id=user.id,
        subject_slug=clean_slug,
        title=data.title.strip(),
        original_filename=meta["original_filename"],
        resource_type="GENERATED_NOTE",
        file_type=meta["file_type"],
        file_size=meta["file_size"],
        storage_path=meta["storage_path"],
        mime_type=meta["mime_type"],
        topic_name=data.topic_name.strip(),
        folder_id=verified_folder_id,
        content_text=content,
    )
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except Exception:
        db.rollback()
        delete_stored_file(meta["storage_path"])
        raise

    return ResourceItemResponse.model_validate(item)


# ---------------------------------------------------------------------------
# Individual Item Operations (Preview, Download, Rename, Move, Delete)
# ---------------------------------------------------------------------------

@router.get("/item/{resource_id}/download")
def download_resource(
    resource_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _get_owned_resource(db, user.id, resource_id)
    file_path = get_existing_file_path(item.storage_path)
    if file_path is not None:
        return FileResponse(
            path=file_path,
            filename=item.original_filename,
            media_type=item.mime_type or "application/octet-stream",
        )
    if item.content_text is not None:
        return PlainTextResponse(
            content=item.content_text,
            media_type="text/markdown; charset=utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="{item.original_filename}"'
            },
        )
    raise HTTPException(status_code=404, detail="Stored file not found.")


@router.get("/item/{resource_id}/preview")
def preview_resource(
    resource_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _get_owned_resource(db, user.id, resource_id)
    file_path = get_existing_file_path(item.storage_path)
    if item.file_type in {"TXT", "MD"}:
        if item.content_text is not None:
            return PlainTextResponse(content=item.content_text, media_type="text/plain; charset=utf-8")
        if file_path is not None:
            text = file_path.read_text(encoding="utf-8", errors="replace")[:200000]
            return PlainTextResponse(content=text, media_type="text/plain; charset=utf-8")

    if file_path is not None:
        return FileResponse(
            path=file_path,
            media_type=item.mime_type or "application/octet-stream",
            headers={"Content-Disposition": f'inline; filename="{item.original_filename}"'},
        )
    raise HTTPException(status_code=404, detail="Preview unavailable.")


@router.patch("/item/{resource_id}", response_model=ResourceItemResponse)
def update_resource(
    resource_id: int,
    data: ResourceItemUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _get_owned_resource(db, user.id, resource_id)
    if data.title is not None:
        cleaned = data.title.strip()
        if not cleaned:
            raise HTTPException(status_code=400, detail="Title cannot be empty.")
        item.title = cleaned
    if data.topic_name is not None:
        item.topic_name = data.topic_name.strip() or None
    if data.clear_folder:
        item.folder_id = None
    elif data.folder_id is not None:
        folder = _get_owned_folder(db, user.id, data.folder_id, item.subject_slug)
        item.folder_id = folder.id
    if data.content_text is not None and item.resource_type == "GENERATED_NOTE":
        item.content_text = data.content_text
        item.file_size = len(data.content_text.encode("utf-8"))

    item.updated_at = _utcnow()
    db.commit()
    db.refresh(item)
    return ResourceItemResponse.model_validate(item)


@router.delete("/item/{resource_id}")
def delete_resource(
    resource_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _get_owned_resource(db, user.id, resource_id)
    storage_path = item.storage_path
    db.delete(item)
    db.commit()
    delete_stored_file(storage_path)
    return {"message": "Resource deleted."}


@router.post("/{subject_slug}/bulk")
def bulk_resource_action(
    subject_slug: str,
    data: BulkResourceAction,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    items = db.scalars(
        select(ResourceItem).where(
            ResourceItem.user_id == user.id,
            ResourceItem.subject_slug == clean_slug,
            ResourceItem.id.in_(data.resource_ids),
        )
    ).all()
    if not items:
        raise HTTPException(status_code=404, detail="No matching resources found in this subject.")

    if data.action == "move":
        target_folder_id = None
        if data.folder_id is not None and data.folder_id > 0:
            folder = _get_owned_folder(db, user.id, data.folder_id, clean_slug)
            target_folder_id = folder.id
        for item in items:
            item.folder_id = target_folder_id
            item.updated_at = _utcnow()
        db.commit()
        return {"message": f"Moved {len(items)} item(s).", "count": len(items)}

    paths = [i.storage_path for i in items]
    for item in items:
        db.delete(item)
    db.commit()
    for p in paths:
        delete_stored_file(p)
    return {"message": f"Deleted {len(items)} item(s).", "count": len(items)}
