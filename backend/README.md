# NRI360 API (FastAPI)

Python backend for NRI360. Phase 1 scope: client intake. Built to grow into the client portal and AI services.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/v1/intake` | `X-Internal-Token` (Next.js server only) | Save a client profile from the website form |
| GET | `/v1/admin/intakes` | `X-API-Key` | List intakes; filter by `status`, `service`; paginate with `limit`, `offset` |
| PATCH | `/v1/admin/intakes/{id}` | `X-API-Key` | Set status: `new`, `contacted`, `qualified`, `closed` |
| GET | `/health` | none | Database check |

Interactive docs at `/docs` when `ENVIRONMENT` is not `production`.

## Data model

- `clients`: one row per email (name, phone, contact preference, city, visa status).
- `intakes`: each form submission (follow-up details as JSON, urgency, source, plan, message, consents, salted IP hash, status).
- `intake_services`: one row per selected service, indexed for reporting.

Privacy by design: raw IPs are never stored (salted HMAC only), messages containing SSN, card or account numbers or A-numbers are rejected, and the optional notification webhook sends only the intake id, services and visa status.

## Local development

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env              # point DATABASE_URL at a local Postgres
alembic upgrade head
uvicorn app.main:app --reload     # http://localhost:8000/docs
pytest                            # SQLite by default; set TEST_DATABASE_URL to test on Postgres
```

New table or column: edit `app/models.py`, then `alembic revision --autogenerate -m "describe change"` and review the file before committing.
