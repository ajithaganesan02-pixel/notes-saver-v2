from datetime import datetime, timezone
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, field_serializer


class NoteBase(BaseModel):
    title: str
    content: str = ""
    category: Optional[str] = "General"
    color: Optional[str] = "purple"
    reminder_at: Optional[datetime] = None
    is_encrypted: Optional[bool] = False
    encrypted_data: Optional[str] = None


class NoteCreate(NoteBase):
    pass


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    color: Optional[str] = None
    is_favorite: Optional[bool] = None
    reminder_at: Optional[datetime] = None
    is_encrypted: Optional[bool] = None
    encrypted_data: Optional[str] = None
    sort_order: Optional[int] = None


class NoteReorderItem(BaseModel):
    id: int
    sort_order: int


class NoteReorderRequest(BaseModel):
    items: List[NoteReorderItem]


class NoteOut(NoteBase):
    id: int
    is_favorite: bool
    is_trashed: bool
    trashed_at: Optional[datetime] = None
    sort_order: int
    created_at: datetime
    updated_at: datetime

    @field_serializer("created_at", "updated_at", "reminder_at", "trashed_at", when_used="always")
    def serialize_datetime(self, dt: Optional[datetime]) -> Optional[str]:
        if dt is None:
            return None
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat().replace("+00:00", "Z")

    model_config = ConfigDict(from_attributes=True)
