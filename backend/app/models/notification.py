from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text

from app.db.base import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String(100), default="default_user", index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False, default="")
    notification_type = Column(
        String(50), default="activity", index=True
    )  # 'reminder', 'activity', 'system'
    related_note_id = Column(Integer, nullable=True)
    related_note_title = Column(String(255), nullable=True)
    read_status = Column(Boolean, default=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
