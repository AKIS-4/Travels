# Voya API (FastAPI + Postgres)

Backend for auth, lead forms (hire/tickets/forex/import-export/Veena tours), and office ERP.

## Prerequisites

- Docker / Docker Compose
- Python 3.12+

## Quick start

From the **repo root**:

```bash
docker compose up -d
```

From **`backend/`**:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

- Docs: http://localhost:8000/docs
- Health: http://localhost:8000/health
- Auth: `POST /api/v1/auth/signup`, `POST /api/v1/auth/signin`, `GET /api/v1/auth/me`
- Hire: `POST /api/v1/hire-requests`, `GET /api/v1/hire-requests/me` (Bearer JWT required)
- Tickets (lead form): `POST /api/v1/ticket-requests`, `GET /api/v1/ticket-requests/me` (Bearer JWT required)
- Veena tour enquiries: `POST /api/v1/tour-requests`, `GET /api/v1/tour-requests/me` (Bearer JWT; form-only, no package catalog)

Frontend WhatsApp handoff uses `NEXT_PUBLIC_WHATSAPP_NUMBER` in `.env.local` (digits with country code).

Frontend expects `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` in `.env.local`.

## Database

Local Postgres: root `docker-compose.yml` (`postgres:16`).

Host port **5433** → container `5432` (avoids clash with system Postgres on 5432).

### Inspect data from the terminal

Inside the Docker container (recommended):

```bash
docker exec -it voya-postgres psql -U voya -d voya
```

Useful once inside `psql`:

```sql
\dt
\d users
\d hire_requests
SELECT id, email, name FROM users;
SELECT id, status, pickup, destination, created_at FROM hire_requests ORDER BY id DESC;
```

Exit with `\q`.

From the host with local `psql` installed:

```bash
psql "postgresql://voya:voya_dev_password@localhost:5433/voya"
```

Production later: point `DATABASE_URL` at managed Postgres (Supabase / Neon / RDS). Same Alembic migrations apply. Change `JWT_SECRET` before deploy.
