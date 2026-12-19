from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


GenderIllustration = Literal["girl", "boy", "neutral"]
LearningTrack = Literal[
    "Software Development",
    "Artificial Intelligence & ML",
    "Cybersecurity",
    "Data Science",
    "Cloud Computing",
    "Networking",
]
DailyGoal = Literal[30, 60, 90, 120]
Language = Literal["English (US)", "English (UK)", "English (India)", "Hindi"]
FontFamily = Literal["Inter", "Poppins", "Nunito"]


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    display_name: str
    academic_program: str = ""
    gender_illustration: GenderIllustration = "neutral"
    learning_track: LearningTrack = "Software Development"
    daily_goal_minutes: DailyGoal = 60
    language: Language = "English (US)"
    font_family: FontFamily = "Inter"

    study_reminders: bool = True
    quiz_alerts: bool = True
    weekly_digest: bool = False
    ai_suggestions: bool = True
    share_progress_with_mentor: bool = False
    show_on_leaderboard: bool = False

    onboarding_completed: bool = False


class ProfileUpdate(BaseModel):
    # Reject attempts to write unknown or account-security fields.
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    display_name: str | None = Field(default=None, min_length=1, max_length=150)
    academic_program: str | None = Field(default=None, max_length=150)
    gender_illustration: GenderIllustration | None = None
    learning_track: LearningTrack | None = None
    daily_goal_minutes: DailyGoal | None = None
    language: Language | None = None
    font_family: FontFamily | None = None

    study_reminders: bool | None = None
    quiz_alerts: bool | None = None
    weekly_digest: bool | None = None
    ai_suggestions: bool | None = None
    share_progress_with_mentor: bool | None = None
    show_on_leaderboard: bool | None = None

    onboarding_completed: bool | None = None
