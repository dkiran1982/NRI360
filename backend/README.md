# NRI360 API (FastAPI)

Python backend for NRI360. Phase 1 scope: client intake. Built to grow into the client portal and AI services.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/v1/intake` | `X-Internal-Token` (Next.js server only) | Save a client profile from the website form |
| GET | `/v1/admin/intakes` | `X-API-Key` | List intakes; filter by `status`, `service`; paginate with `limit`, `offset` |
| PATCH | `/v1/admin/intakes/{id}` | `X-API-Key` | Set status: `new`, `contacted`, `qualified`, `closed` |
| GET | `/v1/blog/posts` | Internal token | List published blog posts |
| GET | `/v1/blog/posts/{slug}` | Internal token | Read a published post and approved comments |
| POST | `/v1/blog/posts/{slug}/comments` | Internal token | Submit a comment for moderation |
| POST | `/v1/admin/blog/auth/login` | Username/password | Start an admin session |
| GET/POST | `/v1/admin/blog/auth/me`, `/auth/logout` | Admin session | Get identity or end session |
| GET/POST | `/v1/admin/blog/posts` | Admin session | List or create posts |
| PATCH/DELETE | `/v1/admin/blog/posts/{id}` | Admin session | Edit or remove a post |
| GET | `/v1/admin/blog/comments` | Admin session | List comments, optionally filter by status |
| PATCH | `/v1/admin/blog/comments/{id}` | Admin session | Approve or reject a comment |
| GET/POST | `/v1/admin/blog/accounts` | Super admin session | List or create named accounts |
| PATCH | `/v1/admin/blog/accounts/{id}` | Super admin session | Edit, deactivate or reset an account |
| GET | `/health` | none | Database check |

Interactive docs at `/docs` when `ENVIRONMENT` is not `production`.

## Data model

- `clients`: one row per email (name, phone, contact preference, city, visa status).
- `intakes`: each form submission (follow-up details as JSON, urgency, source, plan, message, consents, salted IP hash, status).
- `intake_services`: one row per selected service, indexed for reporting.
- `blog_posts`: articles and news items, with draft/published state.
- `blog_comments`: reader comments held as pending until an administrator approves them.

Blog admins sign in at `/admin/blog` with named usernames and passwords. Passwords are stored as scrypt hashes; browser sessions use revocable, HttpOnly cookies and expire after eight hours. Bootstrap the first super admin once after the database migration with `docker compose exec api python -m app.bootstrap_admin` (or `python -m app.bootstrap_admin` from the backend directory locally). The super admin can create, edit, deactivate and reset accounts in the dashboard. At least one active super admin is always required. The `ADMIN_API_KEY` setting remains only for the legacy intake-management API. Public comments are rate-limited and are not displayed until approved.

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
