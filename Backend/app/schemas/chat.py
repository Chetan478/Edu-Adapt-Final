from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ChatProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    subject_slug: str | None = Field(default=None, max_length=80)
    description: str | None = Field(default=None, max_length=400)


class ChatProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=400)


class ChatProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    subject_slug: str | None
    description: str | None
    conversation_count: int = 0
    created_at: datetime
    updated_at: datetime


class ChatMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    conversation_id: int
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime


class ChatConversationCreate(BaseModel):
    category: Literal["NORMAL", "PROJECT"] = "NORMAL"
    project_id: int | None = None
    title: str | None = Field(default=None, max_length=200)
    subject_slug: str | None = Field(default=None, max_length=80)


class ChatConversationUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    is_pinned: bool | None = None
    category: Literal["NORMAL", "PROJECT"] | None = None
    project_id: int | None = None


class ChatConversationSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    project_id: int | None
    category: Literal["NORMAL", "PROJECT"]
    title: str
    subject_slug: str | None
    is_pinned: bool
    message_count: int = 0
    created_at: datetime
    updated_at: datetime


class ChatConversationDetail(ChatConversationSummary):
    messages: list[ChatMessageResponse] = []


class ChatSendRequest(BaseModel):
    conversation_id: int | None = None
    message: str = Field(..., min_length=1, max_length=12000)
    category: Literal["NORMAL", "PROJECT"] = "NORMAL"
    project_id: int | None = None
    subject_slug: str | None = Field(default=None, max_length=80)
    topic_name: str | None = Field(default=None, max_length=200)
