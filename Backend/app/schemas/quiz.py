from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class QuizAttemptCreate(BaseModel):
    quiz_id: str = Field(..., min_length=1, max_length=120)
    quiz_title: str = Field(..., min_length=1, max_length=200)
    topic: str | None = Field(default=None, max_length=200)
    difficulty: str = Field(default="Intermediate", max_length=30)
    score: int = Field(..., ge=0)
    total_questions: int = Field(..., ge=1)
    answers_json: str = Field(default="{}", max_length=20000)


class QuizAttemptResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    subject_slug: str
    quiz_id: str
    quiz_title: str
    topic: str | None
    difficulty: str
    score: int
    total_questions: int
    percentage: int
    answers_json: str
    created_at: datetime
