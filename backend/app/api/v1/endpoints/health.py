from fastapi import APIRouter

from app.core.config import settings
from app.schemas.common import ApiResponse

router = APIRouter()


@router.get("", response_model=ApiResponse[dict])
def health_check():
    return ApiResponse(
        message="Notes Saver Enterprise API is operational",
        data={
            "status": "healthy",
            "version": settings.VERSION,
            "architecture": "FastAPI + Pydantic v2 + SQLAlchemy 2.0",
        },
    )
