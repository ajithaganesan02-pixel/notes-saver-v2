from fastapi import APIRouter

from app.api.v1.endpoints import categories, health, notes, notifications, trash

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(notes.router, prefix="/notes", tags=["Notes"])
api_router.include_router(categories.router, prefix="/categories", tags=["Categories"])
api_router.include_router(trash.router, prefix="/trash", tags=["Trash"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
