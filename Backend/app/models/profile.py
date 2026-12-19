from sqlalchemy import Boolean, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    # A primary key that is also a foreign key guarantees one profile per user.
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )

    display_name: Mapped[str] = mapped_column(String(150), nullable=False)
    academic_program: Mapped[str] = mapped_column(String(150), nullable=False)
    gender_illustration: Mapped[str] = mapped_column(String(20), nullable=False)
    learning_track: Mapped[str] = mapped_column(String(80), nullable=False)
    daily_goal_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    language: Mapped[str] = mapped_column(String(30), nullable=False)
    font_family: Mapped[str] = mapped_column(String(30), nullable=False)

    study_reminders: Mapped[bool] = mapped_column(Boolean, nullable=False)
    quiz_alerts: Mapped[bool] = mapped_column(Boolean, nullable=False)
    weekly_digest: Mapped[bool] = mapped_column(Boolean, nullable=False)
    ai_suggestions: Mapped[bool] = mapped_column(Boolean, nullable=False)
    share_progress_with_mentor: Mapped[bool] = mapped_column(Boolean, nullable=False)
    show_on_leaderboard: Mapped[bool] = mapped_column(Boolean, nullable=False)

    onboarding_completed: Mapped[bool] = mapped_column(Boolean, nullable=False)
