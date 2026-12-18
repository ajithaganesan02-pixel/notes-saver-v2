from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CategoryBase(BaseModel):
    name: str
    icon: Optional[str] = "📁"
    color: Optional[str] = "purple"


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None


class CategoryOut(CategoryBase):
    id: int
    note_count: Optional[int] = 0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
