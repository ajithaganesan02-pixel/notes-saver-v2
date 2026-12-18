from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.schemas.notification import NotificationCreate


class NotificationRepository:
    def get_all(
        self,
        db: Session,
        notification_type: Optional[str] = None,
        read_status: Optional[bool] = None,
        limit: int = 100,
    ) -> List[Notification]:
        query = db.query(Notification)
        if notification_type:
            query = query.filter(Notification.notification_type == notification_type)
        if read_status is not None:
            query = query.filter(Notification.read_status == read_status)
        return query.order_by(Notification.created_at.desc()).limit(limit).all()

    def get_stats(self, db: Session) -> dict:
        total = db.query(Notification).count()
        unread = db.query(Notification).filter(Notification.read_status.is_(False)).count()
        read = total - unread
        return {"total": total, "unread": unread, "read": read}

    def create(self, db: Session, data: NotificationCreate) -> Notification:
        notif = Notification(
            user_id=data.user_id or "default_user",
            title=data.title,
            message=data.message,
            notification_type=data.notification_type,
            related_note_id=data.related_note_id,
            related_note_title=data.related_note_title,
            read_status=False,
        )
        db.add(notif)
        db.commit()
        db.refresh(notif)
        return notif

    def mark_read(
        self, db: Session, notif_id: int, read_status: bool = True
    ) -> Optional[Notification]:
        notif = db.query(Notification).filter(Notification.id == notif_id).first()
        if notif:
            notif.read_status = read_status
            db.commit()
            db.refresh(notif)
        return notif

    def mark_all_read(self, db: Session) -> int:
        count = (
            db.query(Notification)
            .filter(Notification.read_status.is_(False))
            .update({"read_status": True})
        )
        db.commit()
        return count

    def delete(self, db: Session, notif_id: int) -> bool:
        notif = db.query(Notification).filter(Notification.id == notif_id).first()
        if notif:
            db.delete(notif)
            db.commit()
            return True
        return False

    def clear_all(self, db: Session) -> int:
        count = db.query(Notification).delete()
        db.commit()
        return count


notification_repo = NotificationRepository()
