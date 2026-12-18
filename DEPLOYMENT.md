# 🚀 Notes Saver Enterprise v2.0 — Production Deployment Guide
**Gavi Technologies — Autonomous Engineering Standard**

---

## 📋 Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Deployment Options](#deployment-options)
   - [Option A: 1-Click Production Launch (Local / VM Server)](#option-a-1-click-production-launch-local--vm-server)
   - [Option B: Containerized Deployment (Docker Compose)](#option-b-containerized-deployment-docker-compose)
   - [Option C: Linux VPS / Ubuntu Server (Systemd + Nginx)](#option-c-linux-vps--ubuntu-server-systemd--nginx)
   - [Option D: Cloud Container Deployment (GCP / AWS / Render / Railway)](#option-d-cloud-container-deployment)
4. [Environment Configurations](#environment-configurations)
5. [PWA & Offline-First Production Verification](#pwa--offline-first-production-verification)
6. [Database Backup & Maintenance](#database-backup--maintenance)
7. [Health Checks & Verification](#health-checks--verification)

---

## 1. Architecture Overview

```
                      +-----------------------------+
                      |   Client Browser / PWA      |
                      | (Desktop, Mobile, Tablet)   |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      |       Nginx / Vite Host     |
                      |   Port: 8088 / 80 (HTTPS)   |
                      |  - Static Assets & PWA      |
                      |  - Service Worker (sw.js)   |
                      |  - Reverse Proxy for /api   |
                      +--------------+--------------+
                                     |
                           /api/v1/* | HTTP 1.1
                                     v
                      +-----------------------------+
                      |     FastAPI Backend (Uvicorn)|
                      |         Port: 8008          |
                      |  - Pydantic v2 Validation   |
                      |  - SQLAlchemy 2.0 ORM       |
                      |  - UTC Date Serialization   |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      |     SQLite / PostgreSQL     |
                      |      notes_saver_v2.db      |
                      +-----------------------------+
```

---

## 2. Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ / v22+ recommended) & `npm`
- **Python**: v3.11 or higher & `pip`
- **Docker & Docker Compose** *(Optional, for containerized deployments)*

---

## 3. Deployment Options

### Option A: 1-Click Production Launch (Local / Windows Server)

1. **Windows:**
   Run the batch launcher:
   ```cmd
   cd c:\GaviTech\notes-saver-v2
   .\start-production.bat
   ```
   Or via PowerShell:
   ```powershell
   cd c:\GaviTech\notes-saver-v2
   .\start-production.ps1
   ```

2. **Linux / macOS:**
   ```bash
   cd notes-saver-v2
   chmod +x start-production.sh
   ./start-production.sh
   ```

**Active URLs:**
- **Frontend PWA:** `http://localhost:8088`
- **Backend API:** `http://127.0.0.1:8008/api/v1/health`
- **Interactive Swagger Docs:** `http://127.0.0.1:8008/api/v1/docs`

---

### Option B: Containerized Deployment (Docker Compose)

For production servers with Docker installed:

1. Clone or copy `notes-saver-v2` to your production server.
2. Build and launch all containers in detached mode:
   ```bash
   docker compose up -d --build
   ```
3. Check status:
   ```bash
   docker compose ps
   ```
4. View real-time logs:
   ```bash
   docker compose logs -f
   ```

**Container Layout:**
- `notes-saver-frontend`: Nginx Alpine serving optimized React bundle and reverse-proxying `/api/` on port `8088`.
- `notes-saver-backend`: Python 3.11-slim running FastAPI with multi-worker Uvicorn on port `8008`.
- `notes_backend_data`: Persistent volume for SQLite database storage.

---

### Option C: Linux VPS / Ubuntu Server (Systemd + Nginx)

1. **Backend Systemd Service (`/etc/systemd/system/notes-saver-backend.service`):**
   ```ini
   [Unit]
   Description=Notes Saver Enterprise Backend
   After=network.target

   [Service]
   User=www-data
   WorkingDirectory=/var/www/notes-saver-v2/backend
   ExecStart=/usr/bin/python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8008 --workers 4
   Restart=always
   RestartSec=5
   Environment="ENVIRONMENT=production"
   Environment="DATABASE_URL=sqlite:////var/www/notes-saver-v2/backend/data/notes_saver_v2.db"

   [Install]
   WantedBy=multi-user.target
   ```

2. **Enable & Start Backend:**
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable notes-saver-backend
   sudo systemctl start notes-saver-backend
   ```

3. **Nginx Site Configuration (`/etc/nginx/sites-available/notes-saver`):**
   Copy `frontend/nginx.conf` and update `server_name` to your domain.
   ```bash
   sudo ln -s /etc/nginx/sites-available/notes-saver /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

4. **SSL / HTTPS with Certbot:**
   ```bash
   sudo certbot --nginx -d your-notes-domain.com
   ```

---

### Option D: Cloud Container Deployment

- **Render / Railway / Fly.io:**
  - Connect your GitHub repository.
  - Set root directory to `notes-saver-v2/backend` for API service (Docker).
  - Set root directory to `notes-saver-v2/frontend` for Web service (Static / Docker).
- **Google Cloud Run:**
  - Build and push frontend and backend images via Artifact Registry:
    ```bash
    gcloud builds submit --tag gcr.io/PROJECT_ID/notes-backend ./backend
    gcloud builds submit --tag gcr.io/PROJECT_ID/notes-frontend ./frontend
    ```
  - Deploy each service with autoscaling.

---

## 4. Environment Configurations

### Backend (`backend/.env`)
| Variable | Default | Description |
|---|---|---|
| `PROJECT_NAME` | `Notes Saver Enterprise API` | API service branding name |
| `VERSION` | `2.0.0` | API release version |
| `ENVIRONMENT` | `production` | Deployment mode |
| `HOST` | `0.0.0.0` | Binding host IP |
| `PORT` | `8008` | Service port |
| `WORKERS` | `2` | Uvicorn worker process count |
| `DATABASE_URL` | `sqlite:///./notes_saver_v2.db` | SQLAlchemy connection URL |
| `BACKEND_CORS_ORIGINS` | `["*"]` | Allowed CORS origins list |

### Frontend (`frontend/.env`)
| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | *(empty)* | Custom API endpoint (e.g. `https://api.domain.com/api/v1`) |
| `VITE_APP_ENV` | `production` | Environment mode |

---

## 5. PWA & Offline-First Production Verification
- **App Shell Pre-caching:** `public/sw.js` caches `index.html`, CSS, JS, and font assets.
- **Client-Side Database:** Dexie.js v4 stores notes, categories, and sync queue in IndexedDB.
- **Service Worker Lifecycle:**
  - Auto-updates on new version deploy.
  - Bypasses cache for `manifest.webmanifest` and `sw.js` via `no-cache` Nginx headers.
- **Favicon & Icons:**
  - Full Gavi Technologies emblem verified across `favicon.svg`, `favicon.ico`, `favicon-192.png`, and `favicon-512.png`.

---

## 6. Database Backup & Maintenance

### SQLite Automated Backup Script:
```bash
# Backup command
sqlite3 notes_saver_v2.db ".backup 'backups/notes_saver_$(date +%Y%m%d_%H%M%S).db'"
```

### Database Migration:
To switch from SQLite to PostgreSQL in production:
1. Update `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@db-host:5432/notes_db"
   ```
2. Install `psycopg2-binary` or `asyncpg`.
3. Restart the backend service; SQLAlchemy automatically initializes all required tables and default seed data on startup.

---

## 7. Health Checks & Verification

To verify full system readiness anytime, run the pre-flight verification script:
```bash
python verify_deployment.py
```
Expected output:
```text
==============================================================
  🎉 ALL DEPLOYMENT PRE-FLIGHT CHECKS PASSED! (5/5)
  System is 100% PRODUCTION READY.
==============================================================
```
