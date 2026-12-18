import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_health():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["data"]["status"] == "healthy"


def test_categories():
    res = client.get("/api/v1/categories")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert len(data["data"]) >= 5


def test_notes_crud():
    # 1. Create note
    res = client.post(
        "/api/v1/notes",
        json={
            "title": "Architecture Test Note",
            "content": "Testing FastAPI + Pydantic v2 + SQLAlchemy 2.0",
            "category": "Ideas",
            "color": "purple",
        },
    )
    assert res.status_code == 201
    created = res.json()["data"]
    note_id = created["id"]
    assert created["title"] == "Architecture Test Note"

    # 2. Get note
    res = client.get(f"/api/v1/notes/{note_id}")
    assert res.status_code == 200
    assert res.json()["data"]["id"] == note_id

    # 3. Toggle favorite
    res = client.post(f"/api/v1/notes/{note_id}/favorite")
    assert res.status_code == 200
    assert res.json()["data"]["is_favorite"] is True

    # 4. Soft delete
    res = client.delete(f"/api/v1/notes/{note_id}")
    assert res.status_code == 200

    # 5. Check in trash
    res = client.get("/api/v1/trash")
    assert res.status_code == 200
    trash_items = res.json()["data"]
    assert any(n["id"] == note_id for n in trash_items)

    # 6. Restore from trash
    res = client.post(f"/api/v1/trash/{note_id}/restore")
    assert res.status_code == 200
    assert res.json()["data"]["is_trashed"] is False


def test_notifications():
    # 1. Fetch stats
    res = client.get("/api/v1/notifications/stats")
    assert res.status_code == 200
    stats = res.json()
    assert "total" in stats
    assert "unread" in stats
    assert "read" in stats

    # 2. Create notification
    res = client.post(
        "/api/v1/notifications",
        json={
            "title": "System Diagnostic Alert",
            "message": "All database and API endpoints operational.",
            "notification_type": "system",
        },
    )
    assert res.status_code == 201
    notif = res.json()
    notif_id = notif["id"]
    assert notif["title"] == "System Diagnostic Alert"
    assert notif["read_status"] is False

    # 3. Mark as read
    res = client.put(f"/api/v1/notifications/{notif_id}/read?read=true")
    assert res.status_code == 200
    assert res.json()["read_status"] is True

    # 4. List notifications
    res = client.get("/api/v1/notifications")
    assert res.status_code == 200
    items = res.json()
    assert any(n["id"] == notif_id for n in items)

    # 5. Mark all as read
    res = client.put("/api/v1/notifications/mark-all-read")
    assert res.status_code == 200

    # 6. Delete notification
    res = client.delete(f"/api/v1/notifications/{notif_id}")
    assert res.status_code == 200
