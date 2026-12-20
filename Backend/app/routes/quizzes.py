from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.quiz import QuizAttempt
from app.models.user import User
from app.routes.auth import get_current_user
from app.schemas.quiz import QuizAttemptCreate, QuizAttemptResponse
from app.services.storage_service import validate_subject_slug

router = APIRouter(prefix="/api/quizzes", tags=["Quizzes"])


@router.get("/{subject_slug}/attempts", response_model=list[QuizAttemptResponse])
def list_quiz_attempts(
    subject_slug: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    attempts = db.scalars(
        select(QuizAttempt)
        .where(
            QuizAttempt.user_id == user.id,
            QuizAttempt.subject_slug == clean_slug,
        )
        .order_by(QuizAttempt.created_at.desc(), QuizAttempt.id.desc())
        .limit(50)
    ).all()
    return [QuizAttemptResponse.model_validate(a) for a in attempts]


@router.post("/{subject_slug}/attempts", response_model=QuizAttemptResponse, status_code=201)
def record_quiz_attempt(
    subject_slug: str,
    data: QuizAttemptCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clean_slug = validate_subject_slug(subject_slug)
    clamped_score = min(data.score, data.total_questions)
    percentage = round((clamped_score / data.total_questions) * 100)
    attempt = QuizAttempt(
        user_id=user.id,
        subject_slug=clean_slug,
        quiz_id=data.quiz_id,
        quiz_title=data.quiz_title,
        topic=data.topic,
        difficulty=data.difficulty,
        score=clamped_score,
        total_questions=data.total_questions,
        percentage=percentage,
        answers_json=data.answers_json,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return QuizAttemptResponse.model_validate(attempt)
