from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models import Category, Notification  # Import to register models

# Ensure tables exist on import as well as lifespan
Base.metadata.create_all(bind=engine)


def seed_initial_data():
    db = SessionLocal()
    try:
        # Seed categories if none exist
        if db.query(Category).count() == 0:
            defaults = [
                ("Ideas", "💡", "amber"),
                ("Study", "📚", "blue"),
                ("Work", "💼", "green"),
                ("Personal", "👤", "pink"),
                ("General", "📝", "purple"),
            ]
            for name, icon, color in defaults:
                db.add(Category(name=name, icon=icon, color=color))
            db.commit()

        # Seed welcome notifications if none exist
        if db.query(Notification).count() == 0:
            notifs = [
                Notification(
                    title="Welcome to Notes Saver Enterprise v2",
                    message="Your notes workspace is now modernized with Offline-First IndexedDB, Client-Side E2EE, and FastAPI.",
                    notification_type="system",
                    read_status=False,
                ),
                Notification(
                    title="Security Tip: AES-GCM 256",
                    message="You can now lock any note with a custom encryption passphrase for zero-knowledge privacy.",
                    notification_type="system",
                    read_status=True,
                ),
            ]
            for n in notifs:
                db.add(n)
            db.commit()
    except Exception as e:
        print(f"Seed error: {e}")
    finally:
        db.close()


seed_initial_data()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_initial_data()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": f"{settings.API_V1_STR}/docs",
        "status": "online",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8008, reload=True)
