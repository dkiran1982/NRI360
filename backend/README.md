# NRI360 API (FastAPI)

Python backend for NRI360. Phase 1 scope: client intake. Built to grow into the client portal and AI services.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/v1/intake` | `X-Internal-Token` (Next.js server only) | Save a client profile from the website form |
| GET | `/v1/admin/intakes` | `X-API-Key` | List intakes; filter by `status`, `service`; paginate with `limit`, `offset` |
| PATCH | `/v1/admin/intakes/{id}` | `X-API-Key` | Set status: `new`, `contacted`, `qualified`, `closed` |
| POST | `/v1/client/auth/request-code` | Internal token | Email a one-time code to a known client address |
| POST | `/v1/client/auth/verify-code` | Internal token | Verify the code and start a client session |
| GET | `/v1/client/auth/me` | Client session | Read the client identity |
| POST | `/v1/client/auth/logout` | Client session | Revoke the current client session |
| GET | `/v1/client/submissions` | Client session | List only the signed-in client's requests and per-service decisions |
| GET | `/v1/client/submissions/{id}/activity` | Client session | Read activity for the signed-in client's request |
| GET/POST | `/v1/client/submissions/{id}/services/{service_id}/messages` | Client session | Read or post messages for the client's approved service request |
| GET | `/v1/admin/consultations` | Named admin session | List requests inside the admin's assigned scope |
| PATCH | `/v1/admin/consultations/{id}` | Named admin session | Edit an in-scope client's profile and request details; save an audit event |
| PATCH | `/v1/admin/consultations/{id}/services/{service_id}/approval` | Named admin session | Approve or reject an in-scope service request |
| PATCH | `/v1/admin/consultations/{id}/services/{service_id}/status` | Named admin session | Update in-scope service progress |
| GET | `/v1/admin/consultations/{id}/activity` | Named admin session | Read activity within the admin's assigned scope |
| GET/POST | `/v1/admin/consultations/{id}/services/{service_id}/messages` | Named admin session | Read or post messages after service approval |
| GET | `/v1/blog/posts` | Internal token | List published blog posts |
| GET | `/v1/blog/posts/{slug}` | Internal token | Read a published post and approved comments |
| POST | `/v1/blog/posts/{slug}/comments` | Internal token | Submit a comment for moderation |
| POST | `/v1/admin/blog/auth/login` | Username/password | Start an admin session |
| GET/POST | `/v1/admin/blog/auth/me`, `/auth/logout` | Admin session | Get identity or end session |
| GET/POST | `/v1/admin/blog/posts` | Admin session | List or create posts |
| PATCH/DELETE | `/v1/admin/blog/posts/{id}` | Admin session | Edit or remove a post |
| GET | `/v1/admin/blog/comments` | Admin session | List comments, optionally filter by status |
| PATCH | `/v1/admin/blog/comments/{id}` | Admin session | Approve or reject a comment |
| GET/POST | `/v1/admin/blog/accounts` | Owner or scoped super user session | List or create accounts within their scope |
| PATCH | `/v1/admin/blog/accounts/{id}` | Owner or scoped super user session | Edit, deactivate or reset an account within their scope |
| GET | `/health` | none | Database check |

Interactive docs at `/docs` when `ENVIRONMENT` is not `production`.

## Data model

- `clients`: one row per email (name, phone, contact preference, city, visa status).
- `intakes`: each form submission (follow-up details as JSON, urgency, source, plan, message, consents, salted IP hash, status).
- `intake_services`: one row per selected service, indexed for reporting.
- `case_messages`: immutable messages per selected service request, with sender identity and timestamp.
- `case_activity`: before/after audit events for profile, request, approval, and progress changes.
- `client_login_codes` and `client_sessions`: expiring one-time-code records and revocable browser sessions; only code and session token hashes are stored.
- `blog_posts`: articles and news items, with draft/published state.
- `blog_comments`: reader comments held as pending until an administrator approves them.

Staff sign in at `/admin/login` or `/admin/blog` using named accounts. Passwords are stored as scrypt hashes; browser sessions use revocable, HttpOnly cookies and expire after eight hours. The supported roles are:

- **Owner:** all verticals/services, case records, activity, and account assignments.
- **Super user:** one or more assigned verticals; manages service admins within those verticals.
- **Service admin:** one assigned service; manages its client requests, profile/request edits, progress, approvals, and approved-request conversations.
- **Client:** separate email-code account; can access only their own profile, requests, messages, and activity.

Verticals are `career`, `education`, `wealth`, and `immigration`, mapped to the four service groups in the intake form. Each selected service has its own pending/approved/rejected decision and new/contacted/qualified/closed progress. A service's shared client/admin message thread opens only after approval. Changes to client profiles, request details, decisions, and progress are retained in the activity history.

### Set up the first owner account

Run the bootstrap after applying the database migrations. It prompts you for the owner's display name, username, and password; password entry is hidden and must be at least 12 characters. No default credentials are created.

From the repository root in Windows PowerShell:

```powershell
Push-Location backend
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.bootstrap_admin
Pop-Location
```

Or, from the `backend` directory with the virtual environment activated:

```bash
python -m alembic upgrade head
python -m app.bootstrap_admin
```

On the Linode systemd deployment, migrations run automatically during deployment. To create the first owner after the first successful deploy, SSH to the server and run:

```bash
cd /opt/nri360/current/api
.venv/bin/python -m app.bootstrap_admin
```

The bootstrap command only works when there are no staff accounts yet. If it reports that accounts already exist, use an existing owner account if available. If there is no owner, have a database administrator review the existing accounts; do not delete them to rerun the bootstrap. Migration `0005` converts prior `super_admin` accounts to `owner`; existing `admin` accounts must be assigned a service before they can see consultation cases. The owner assigns verticals and services in the team-access panel, and at least one active owner must remain. The `ADMIN_API_KEY` setting remains only for the legacy intake-management API. Public blog comments are rate-limited and are not displayed until approved.

Privacy by design: raw IPs are never stored (salted HMAC only), messages containing SSN, card or account numbers or A-numbers are rejected, and the optional notification webhook sends only the intake id, services and visa status.

Client portal sign-in uses a six-digit email code that expires after 10 minutes and is limited to five attempts. A successful sign-in creates a 30-day HttpOnly, SameSite=Lax session cookie. The portal returns the signed-in client's saved profile and own request/service status, shared conversation history, and activity; it never exposes other clients' records. Configure a unique `CLIENT_AUTH_SECRET` and an SMTP sender before enabling this flow:

```env
CLIENT_AUTH_SECRET=<random 32-byte secret>
SMTP_HOST=<your SMTP host>
SMTP_PORT=587
SMTP_USERNAME=<optional, when required by your provider>
SMTP_PASSWORD=<optional, when required by your provider>
SMTP_FROM_EMAIL=<verified sender address>
SMTP_FROM_NAME=NRI360
SMTP_USE_SSL=false
```

Port 587 uses STARTTLS; set `SMTP_USE_SSL=true` when your provider requires implicit TLS (commonly port 465). `CLIENT_AUTH_SECRET`, SMTP credentials and sender configuration belong only in the API environment, never the website's public variables. The consultation admin page lists submitted inquiries; it does not represent scheduled or confirmed appointments.

## Local development

The local development configuration uses SQLite and stores data in `backend/nri360-local.db`. PostgreSQL remains the production database.

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env              # Windows PowerShell: Copy-Item .env.example .env
# Set INTERNAL_TOKEN to the same value configured in the website's root .env.local.
# Replace IP_HASH_SALT, CLIENT_AUTH_SECRET and ADMIN_API_KEY with local random values.
alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
pytest                            # SQLite by default; set TEST_DATABASE_URL to test on Postgres
```

To connect the website, set `NRI360_API_URL=http://127.0.0.1:8000` and the matching `INTERNAL_TOKEN` in the repository-root `.env.local`, then restart `npm run dev`. The API's admin intake endpoint is available at `/v1/admin/intakes` when `ADMIN_API_KEY` is configured.

New table or column: edit `app/models.py`, then `alembic revision --autogenerate -m "describe change"` and review the file before committing.
