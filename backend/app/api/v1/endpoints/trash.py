from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.note_repo import note_repo
from app.schemas.common import ApiResponse
from app.schemas.note import NoteOut

router = APIRouter()


@router.get("", response_model=ApiResponse[List[NoteOut]])
def list_trash(db: Session = Depends(get_db)):
    notes = note_repo.get_trash(db)
    return ApiResponse(data=notes)


@router.post("/{note_id}/restore", response_model=ApiResponse[NoteOut])
def restore_note(note_id: int, db: Session = Depends(get_db)):
    restored = note_repo.restore(db, note_id)
    if not restored:
        raise HTTPException(status_code=404, detail="Note not found in trash")
    return ApiResponse(message="Note restored successfully", data=restored)


@router.delete("/{note_id}", response_model=ApiResponse[dict])
def purge_single_note(note_id: int, db: Session = Depends(get_db)):
    success = note_repo.purge_single(db, note_id)
    if not success:
        raise HTTPException(status_code=404, detail="Note not found")
    return ApiResponse(message="Note permanently deleted", data={"id": note_id})


@router.delete("", response_model=ApiResponse[dict])
def clear_all_trash(db: Session = Depends(get_db)):
    deleted_count = note_repo.purge_all_trash(db)
    return ApiResponse(
        message=f"Cleared {deleted_count} notes from trash", data={"purged": deleted_count}
    )
