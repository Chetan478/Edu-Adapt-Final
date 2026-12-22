from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ResourceFolderCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)


class ResourceFolderUpdate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)


class ResourceFolderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    subject_slug: str
    name: str
    item_count: int = 0
    created_at: datetime


class ResourceItemUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    topic_name: str | None = Field(default=None, max_length=200)
    folder_id: int | None = None
    clear_folder: bool = False
    content_text: str | None = None


class GeneratedNoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    topic_name: str = Field(..., min_length=1, max_length=200)
    instructions: str = Field(default="", max_length=2000)
    content_text: str | None = Field(default=None, max_length=100000)
    folder_id: int | None = None
    use_ai: bool = True


class ResourceItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    subject_slug: str
    title: str
    original_filename: str
    resource_type: Literal["GENERATED_NOTE", "UPLOADED_MATERIAL"]
    file_type: str
    file_size: int
    mime_type: str
    topic_name: str | None
    folder_id: int | None
    content_text: str | None = None
    created_at: datetime
    updated_at: datetime


class BulkResourceAction(BaseModel):
    action: Literal["move", "delete"]
    resource_ids: list[int] = Field(..., min_length=1, max_length=200)
    folder_id: int | None = None
