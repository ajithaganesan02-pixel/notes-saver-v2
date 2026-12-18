from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, ConfigDict, field_serializer


class NotificationBase(BaseModel):
    title: str
    message: str
    notification_type: str = "activity"  # 'reminder', 'activity', 'system'
    related_note_id: Optional[int] = None
    related_note_title: Optional[str] = None


class NotificationCreate(NotificationBase):
    user_id: Optional[str] = "default_user"


class NotificationRead(NotificationBase):
    id: int
    user_id: str
    read_status: bool
    created_at: datetime

    @field_serializer("created_at", when_used="always")
    def serialize_datetime(self, dt: Optional[datetime]) -> Optional[str]:
        if dt is None:
            return None
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat().replace("+00:00", "Z")

    model_config = ConfigDict(from_attributes=True)


class NotificationStats(BaseModel):
    total: int
    unread: int
    read: int
