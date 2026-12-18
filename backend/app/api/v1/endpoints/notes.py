from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.note_repo import note_repo
from app.repositories.notification_repo import notification_repo
from app.schemas.common import ApiResponse
from app.schemas.note import NoteCreate, NoteOut, NoteReorderItem, NoteUpdate
from app.schemas.notification import NotificationCreate

router = APIRouter()


@router.get("", response_model=ApiResponse[List[NoteOut]])
def list_notes(
    category: Optional[str] = Query(None, description="Category filter"),
    search: Optional[str] = Query(None, description="Search term"),
    sort: Optional[str] = Query("latest", description="latest, oldest, alpha, custom"),
    db: Session = Depends(get_db),
):
    notes = note_repo.get_all_active(db, category=category, search=search, sort=sort)
    return ApiResponse(data=notes)


@router.get("/favorites", response_model=ApiResponse[List[NoteOut]])
def list_favorites(db: Session = Depends(get_db)):
    notes = note_repo.get_favorites(db)
    return ApiResponse(data=notes)


@router.post("", response_model=ApiResponse[NoteOut], status_code=201)
def create_note(note_in: NoteCreate, db: Session = Depends(get_db)):
    new_note = note_repo.create(db, note_in)

    # Automatic Activity Notification
    try:
        notification_repo.create(
            db,
            NotificationCreate(
                title="Note Created",
                message=f"You created note '{new_note.title}' in {new_note.category}.",
                notification_type="activity",
                related_note_id=new_note.id,
                related_note_title=new_note.title,
            ),
        )
        if new_note.reminder_at:
            notification_repo.create(
                db,
                NotificationCreate(
                    title="Reminder Scheduled",
                    message=f"Reminder scheduled for '{new_note.title}'.",
                    notification_type="reminder",
                    related_note_id=new_note.id,
                    related_note_title=new_note.title,
                ),
            )
    except Exception as e:
        print(f"Error logging notification: {e}")

    return ApiResponse(message="Note created successfully", data=new_note)


@router.get("/{note_id}", response_model=ApiResponse[NoteOut])
def get_note(note_id: int, db: Session = Depends(get_db)):
    note = note_repo.get_by_id(db, note_id)
    if not note or note.is_trashed:
        raise HTTPException(status_code=404, detail="Note not found")
    return ApiResponse(data=note)


@router.put("/{note_id}", response_model=ApiResponse[NoteOut])
def update_note(note_id: int, note_in: NoteUpdate, db: Session = Depends(get_db)):
    note = note_repo.get_by_id(db, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    updated = note_repo.update(db, note, note_in)
    return ApiResponse(message="Note updated successfully", data=updated)


@router.post("/{note_id}/favorite", response_model=ApiResponse[NoteOut])
def toggle_favorite(note_id: int, db: Session = Depends(get_db)):
    note = note_repo.get_by_id(db, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    updated = note_repo.update(db, note, NoteUpdate(is_favorite=not note.is_favorite))
    return ApiResponse(message="Favorite status updated", data=updated)


@router.delete("/{note_id}", response_model=ApiResponse[dict])
def soft_delete_note(note_id: int, db: Session = Depends(get_db)):
    deleted = note_repo.soft_delete(db, note_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Note not found")
    return ApiResponse(message="Note moved to trash", data={"id": note_id})


@router.post("/reorder", response_model=ApiResponse[dict])
def reorder_notes(payload: List[NoteReorderItem], db: Session = Depends(get_db)):
    note_repo.reorder(db, payload)
    return ApiResponse(message="Notes reordered successfully")
