from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.notification_repo import notification_repo
from app.schemas.notification import NotificationCreate, NotificationRead, NotificationStats

router = APIRouter()


@router.get("", response_model=List[NotificationRead])
def get_notifications(
    notification_type: Optional[str] = Query(None, alias="type"),
    read_status: Optional[int] = Query(None, alias="read"),
    limit: int = 100,
    db: Session = Depends(get_db),
):
    status_bool = bool(read_status) if read_status is not None else None
    return notification_repo.get_all(
        db, notification_type=notification_type, read_status=status_bool, limit=limit
    )


@router.get("/stats", response_model=NotificationStats)
def get_notification_stats(db: Session = Depends(get_db)):
    return notification_repo.get_stats(db)


@router.post("", response_model=NotificationRead, status_code=status.HTTP_201_CREATED)
def create_notification(data: NotificationCreate, db: Session = Depends(get_db)):
    return notification_repo.create(db, data)


@router.put("/mark-all-read")
def mark_all_read(db: Session = Depends(get_db)):
    updated_count = notification_repo.mark_all_read(db)
    return {"message": "All notifications marked as read", "count": updated_count}


@router.put("/{notif_id}/read", response_model=NotificationRead)
def mark_notification_read(notif_id: int, read: bool = True, db: Session = Depends(get_db)):
    notif = notification_repo.mark_read(db, notif_id, read_status=read)
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notif


@router.delete("/clear-all")
def clear_all_notifications(db: Session = Depends(get_db)):
    deleted_count = notification_repo.clear_all(db)
    return {"message": "All notifications cleared", "count": deleted_count}


@router.delete("/{notif_id}")
def delete_notification(notif_id: int, db: Session = Depends(get_db)):
    success = notification_repo.delete(db, notif_id)
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Notification deleted successfully"}
