from datetime import datetime
from typing import List, Optional

from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session

from app.models.note import Note
from app.schemas.note import NoteCreate, NoteReorderItem, NoteUpdate


class NoteRepository:
    def get_all_active(
        self,
        db: Session,
        category: Optional[str] = None,
        search: Optional[str] = None,
        sort: Optional[str] = "latest",
    ) -> List[Note]:
        query = db.query(Note).filter(Note.is_trashed.is_(False))

        if category and category.lower() != "all":
            query = query.filter(Note.category == category)

        if search:
            search_term = f"%{search}%"
            query = query.filter(
                or_(
                    Note.title.ilike(search_term),
                    Note.content.ilike(search_term),
                    Note.category.ilike(search_term),
                )
            )

        if sort == "oldest":
            query = query.order_by(asc(Note.created_at))
        elif sort == "alpha":
            query = query.order_by(asc(Note.title))
        elif sort == "custom":
            query = query.order_by(asc(Note.sort_order), desc(Note.updated_at))
        else:  # default latest
            query = query.order_by(desc(Note.updated_at))

        return query.all()

    def get_favorites(self, db: Session) -> List[Note]:
        return (
            db.query(Note)
            .filter(Note.is_trashed.is_(False), Note.is_favorite.is_(True))
            .order_by(desc(Note.updated_at))
            .all()
        )

    def get_trash(self, db: Session) -> List[Note]:
        return (
            db.query(Note).filter(Note.is_trashed.is_(True)).order_by(desc(Note.trashed_at)).all()
        )

    def get_by_id(self, db: Session, note_id: int) -> Optional[Note]:
        return db.query(Note).filter(Note.id == note_id).first()

    def create(self, db: Session, obj_in: NoteCreate) -> Note:
        # Determine highest sort_order
        max_order = db.query(Note.sort_order).order_by(desc(Note.sort_order)).first()
        next_order = (max_order[0] + 1) if max_order and max_order[0] is not None else 0

        db_obj = Note(
            title=obj_in.title,
            content=obj_in.content,
            category=obj_in.category or "General",
            color=obj_in.color or "purple",
            reminder_at=obj_in.reminder_at,
            is_encrypted=obj_in.is_encrypted or False,
            encrypted_data=obj_in.encrypted_data,
            sort_order=next_order,
            is_favorite=False,
            is_trashed=False,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: Note, obj_in: NoteUpdate) -> Note:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db_obj.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def soft_delete(self, db: Session, note_id: int) -> Optional[Note]:
        db_obj = self.get_by_id(db, note_id)
        if db_obj:
            db_obj.is_trashed = True
            db_obj.trashed_at = datetime.utcnow()
            db.commit()
            db.refresh(db_obj)
        return db_obj

    def restore(self, db: Session, note_id: int) -> Optional[Note]:
        db_obj = self.get_by_id(db, note_id)
        if db_obj:
            db_obj.is_trashed = False
            db_obj.trashed_at = None
            db.commit()
            db.refresh(db_obj)
        return db_obj

    def purge_single(self, db: Session, note_id: int) -> bool:
        db_obj = self.get_by_id(db, note_id)
        if db_obj:
            db.delete(db_obj)
            db.commit()
            return True
        return False

    def purge_all_trash(self, db: Session) -> int:
        deleted = db.query(Note).filter(Note.is_trashed.is_(True)).delete()
        db.commit()
        return deleted

    def reorder(self, db: Session, items: List[NoteReorderItem]) -> bool:
        for item in items:
            db.query(Note).filter(Note.id == item.id).update({"sort_order": item.sort_order})
        db.commit()
        return True


note_repo = NoteRepository()
