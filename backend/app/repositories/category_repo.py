from typing import List, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.note import Note
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate


class CategoryRepository:
    def get_all(self, db: Session) -> List[CategoryOut]:
        categories = db.query(Category).all()
        # Seed default categories if empty
        if not categories:
            default_cats = [
                ("Ideas", "💡", "amber"),
                ("Study", "📚", "blue"),
                ("Work", "💼", "green"),
                ("Personal", "👤", "purple"),
                ("General", "📝", "purple"),
                ("Projects", "🚀", "pink"),
                ("Client Deliverables", "📁", "amber"),
            ]
            for name, icon, color in default_cats:
                cat = Category(name=name, icon=icon, color=color)
                db.add(cat)
            db.commit()
            categories = db.query(Category).all()

        results = []
        for cat in categories:
            count = (
                db.query(func.count(Note.id))
                .filter(Note.category == cat.name, Note.is_trashed.is_(False))
                .scalar()
            )
            results.append(
                CategoryOut(
                    id=cat.id,
                    name=cat.name,
                    icon=cat.icon,
                    color=cat.color,
                    note_count=count,
                    created_at=cat.created_at,
                )
            )
        return results

    def get_by_id(self, db: Session, cat_id: int) -> Optional[Category]:
        return db.query(Category).filter(Category.id == cat_id).first()

    def get_by_name(self, db: Session, name: str) -> Optional[Category]:
        return db.query(Category).filter(Category.name == name).first()

    def create(self, db: Session, obj_in: CategoryCreate) -> Category:
        db_obj = Category(
            name=obj_in.name, icon=obj_in.icon or "📁", color=obj_in.color or "purple"
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: Category, obj_in: CategoryUpdate) -> Category:
        old_name = db_obj.name
        if obj_in.name and obj_in.name != old_name:
            db_obj.name = obj_in.name
            # Cascade update existing notes
            db.query(Note).filter(Note.category == old_name).update({"category": obj_in.name})
        if obj_in.icon:
            db_obj.icon = obj_in.icon
        if obj_in.color:
            db_obj.color = obj_in.color
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, db_obj: Category) -> None:
        cat_name = db_obj.name
        # Safe protection: Move affected notes to 'General'
        db.query(Note).filter(Note.category == cat_name).update({"category": "General"})
        db.delete(db_obj)
        db.commit()


category_repo = CategoryRepository()
