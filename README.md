# 📝 Notes Saver Enterprise v2.0
**Modern Enterprise Edition with Offline-First PWA, FastAPI, and Client-Side E2EE**

Developed by **Gavi Technologies Multi-Role Engineering Team**.

---

## ⚡ Quick Start

### 1. Run in Production Mode
```powershell
# Windows
.\start-production.ps1
# or
.\start-production.bat

# Linux / macOS
chmod +x start-production.sh
./start-production.sh
```

### 2. Run with Docker Compose
```bash
docker compose up -d --build
```

### 3. Verify System Health
```bash
python verify_deployment.py
```

---

## 🌐 Endpoints
- **Frontend App:** [http://localhost:8088](http://localhost:8088)
- **Backend API:** [http://127.0.0.1:8008/api/v1/health](http://127.0.0.1:8008/api/v1/health)
- **Swagger Documentation:** [http://127.0.0.1:8008/api/v1/docs](http://127.0.0.1:8008/api/v1/docs)

---

## 🏗️ Architecture & Technology Stack
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS, Lucide Icons, Dexie.js v4 (Offline-First IndexedDB)
- **Backend:** FastAPI, Pydantic v2, SQLAlchemy 2.0, SQLite / PostgreSQL
- **Security:** AES-GCM 256-bit client-side encryption, Web Crypto API
- **PWA:** Service Worker caching, standalone mobile/desktop install, Web Push Notifications & Audio Chime
- **Production:** Multi-stage Docker, Nginx Alpine, Uvicorn multi-worker

See [DEPLOYMENT.md](file:///c:/GaviTech/notes-saver-v2/DEPLOYMENT.md) for full deployment instructions.
