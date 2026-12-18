from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.category_repo import category_repo
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.schemas.common import ApiResponse

router = APIRouter()


@router.get("", response_model=ApiResponse[List[CategoryOut]])
def list_categories(db: Session = Depends(get_db)):
    categories = category_repo.get_all(db)
    return ApiResponse(data=categories)


@router.post("", response_model=ApiResponse[CategoryOut], status_code=201)
def create_category(cat_in: CategoryCreate, db: Session = Depends(get_db)):
    existing = category_repo.get_by_name(db, cat_in.name)
    if existing:
        raise HTTPException(status_code=400, detail="Category with this name already exists")
    new_cat = category_repo.create(db, cat_in)
    return ApiResponse(
        message="Category created successfully",
        data=CategoryOut(
            id=new_cat.id,
            name=new_cat.name,
            icon=new_cat.icon,
            color=new_cat.color,
            note_count=0,
            created_at=new_cat.created_at,
        ),
    )


@router.put("/{cat_id}", response_model=ApiResponse[CategoryOut])
def update_category(cat_id: int, cat_in: CategoryUpdate, db: Session = Depends(get_db)):
    db_obj = category_repo.get_by_id(db, cat_id)
    if not db_obj:
        raise HTTPException(status_code=404, detail="Category not found")
    if cat_in.name and cat_in.name != db_obj.name:
        existing = category_repo.get_by_name(db, cat_in.name)
        if existing:
            raise HTTPException(status_code=400, detail="Category with this name already exists")
    updated = category_repo.update(db, db_obj, cat_in)
    return ApiResponse(
        message="Category updated successfully",
        data=CategoryOut(
            id=updated.id,
            name=updated.name,
            icon=updated.icon,
            color=updated.color,
            note_count=0,
            created_at=updated.created_at,
        ),
    )


@router.delete("/{cat_id}", response_model=ApiResponse[dict])
def delete_category(cat_id: int, db: Session = Depends(get_db)):
    db_obj = category_repo.get_by_id(db, cat_id)
    if not db_obj:
        raise HTTPException(status_code=404, detail="Category not found")
    category_repo.delete(db, db_obj)
    return ApiResponse(message="Category safely deleted", data={"id": cat_id})
