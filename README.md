# NRI360 website and API

- **Website** (this folder): Next.js (App Router), TypeScript, Tailwind CSS.
- **API** (`backend/`): Python FastAPI + PostgreSQL, see `backend/README.md`.

```
visitor -> Caddy (HTTPS) -> Next.js web -> FastAPI api -> Postgres
```

For the detailed intake, client sign-in and admin inquiry paths, see the [overall flow diagram](./docs/overall-flow.md).
For the full module and deployment view, see the [website architecture diagram](./docs/site-architecture.md).

The website's `/api/intake` validates the form, then forwards it to the API with a shared `INTERNAL_TOKEN`. The API is never exposed to the internet.

The blog uses the same private API. Readers can submit comments, which remain pending until an administrator approves them. Named administrators sign in at `/admin/blog`. For local or Docker instructions to create the initial owner account, see [Set up the first owner account](backend/README.md#set-up-the-first-owner-account). Passwords are hashed and no default credentials are shipped. `ADMIN_API_KEY` remains only for the legacy intake-management API.

## Roles and case access

- **Owner:** global access to all verticals, services, client requests, approvals, conversations, audit history, and team accounts.
- **Super user:** access to assigned verticals; oversees service admins and their cases.
- **Service admin:** access to assigned service cases; can update client/request details, set service progress, approve or reject that service, and communicate with the client after approval.
- **Client:** separate email-code login; can view only their own profile, requests, service progress, messages, and activity history.

The four verticals are Career Orchestration & Professional Growth, Education & Admissions, Wealth & Property Services, and Immigration & Global Mobility. Approval, progress, and conversation history are tracked independently for each selected service. Shared client/admin messages are retained on that service request and are enabled only after approval.

## Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/services` and `/services/[slug]` | Services hub and 10 service pages |
| `/who-we-help` and `/who-we-help/[slug]` | 7 audience pages |
| `/pricing` | Packages with Stripe Payment Links |
| `/about` | Story, founder, values, partners |
| `/resources` | Guides and checklists (coming soon) |
| `/blog` and `/blog/[slug]` | Articles, news and reader comments |
| `/admin/blog` | Admin blog editor and comment moderation |
| `/admin/login` | Dedicated admin sign-in for consultation requests |
| `/portal` | Client email-code sign-in and own consultation requests |
| `/admin/consultations` | Scoped admin view of client requests, service approvals, profile edits, activity and conversations |
| `/contact` | Client intake form (`?service=` and `?plan=` preselect) |
| `/legal/[slug]` | Privacy, terms, refunds, cookies, disclaimer (drafts for attorney review) |

Also: `/api/intake` (form endpoint), `/sitemap.xml`, `/robots.txt`, favicon, JSON-LD (ProfessionalService, Service, FAQPage) and security headers.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

To save local client profiles through FastAPI instead of the website's JSON fallback, follow the SQLite setup in [`backend/README.md`](./backend/README.md), then set `NRI360_API_URL=http://127.0.0.1:8000` and the same `INTERNAL_TOKEN` in the root `.env.local`. Restart the website after changing environment variables.

Client portal sign-in requires SMTP sender credentials and a separate `CLIENT_AUTH_SECRET` in `backend/.env`. Signed-in clients can view their saved contact profile, service progress and approval decisions, shared messages, and activity history; they cannot access other clients' records. Admins can sign in at `/admin/login` and manage only their assigned scope at `/admin/consultations`; the current intake form submits inquiries and does not schedule appointments.

Without `NRI360_API_URL` or `INTAKE_WEBHOOK_URL`, client submissions are validated and saved locally in `backend/nri360-local.json`. The file keeps one client record per email plus the submission history. This local file is ignored by Git.

## Configure (`.env.local` or Vercel environment variables)

- `NEXT_PUBLIC_SITE_URL`: your domain, used for canonical URLs, sitemap and Open Graph.
- `INTAKE_WEBHOOK_URL`: where form submissions go (HubSpot workflow, Zapier, Make, Formspree or your own API). Empty = validated and logged only.
- `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_OFFICE`.
- `NEXT_PUBLIC_BOOKING_URL`: Cal.com or Calendly link.
- `NEXT_PUBLIC_PAY_*`: one Stripe Payment Link per package. Without a link the button becomes "Request this package" and opens the intake form.
- `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`: enables Plausible analytics.

## Edit content

All copy lives in `lib/`, so you can edit text without touching page code:

- `lib/services.ts`: the 10 services (summary, what is included, steps, FAQs, partner notes).
- `lib/content.ts`: audiences, pricing plans, general FAQs, values, partners.
- `lib/legal.ts`: policy drafts.
- `lib/site.ts`: name, tagline, disclaimer, navigation.

Search for `[` to find every placeholder still to fill (prices, partner names, founder story, cities, policy clauses).

## Intake form safeguards

- Server-side validation with zod, honeypot field, simple per-IP rate limit.
- Rejects messages that look like SSNs, card or account numbers, or A-numbers.
- Never asks for passwords, one-time codes or ID numbers.
- For production, move the rate limit to a shared store (Upstash or Vercel KV).

## Deploy to Vercel (alternative)

1. Push this folder to a GitHub repository.
2. Import it in Vercel (framework: Next.js, no extra settings).
3. Add the environment variables above.
4. Add your domain and set `NEXT_PUBLIC_SITE_URL` to it.

## Deploy on a VPS with Apache (current production)

Production at nri360hub.com runs on a single VPS where **Apache** (not Caddy) owns ports 80/443 and terminates TLS (Let's Encrypt via `certbot --apache`, auto-renewed).
Use [`docker-compose.vps.yml`](./docker-compose.vps.yml): it has no Caddy, binds `web` (3000) and `api` (8000) to `127.0.0.1` only, keeps Postgres internal, and caps container logs at 3 x 10 MB.

1. Copy the project to `/opt/nri360` (exclude `node_modules`, `.next`, `.git`, `.env*`) and create `.env` from `deploy/server.env.example` (mode 600).
2. `docker compose -f docker-compose.vps.yml build && docker compose -f docker-compose.vps.yml up -d`
3. Apache vhost: proxy `/` to `http://127.0.0.1:3000/` with `ProxyPreserveHost On` and `X-Forwarded-Proto`; list the root and subdomains as `ServerAlias`; redirect HTTP to HTTPS and `www` to the apex.
4. `certbot --apache -d nri360hub.com -d www... -d careerorch... -d edu... -d wealth... -d immi...`
5. Create the first owner: `docker compose -f docker-compose.vps.yml exec api python -m app.bootstrap_admin`.
6. `NEXT_PUBLIC_*` values are baked in at build time: rebuild `web` after changing them.

The GitHub Actions deploy workflow targets the Caddy setup above; it is not used for the Apache VPS.

## Deploy to Linode (Docker)

The project ships with a production Docker setup:

| File | Purpose |
|---|---|
| `Dockerfile` | Website image: multi-stage build, Next.js standalone, non-root user |
| `backend/Dockerfile` | API image: FastAPI, runs migrations on start, non-root user |
| `docker-compose.yml` | Caddy (HTTPS) + web + api + Postgres 16, with health checks |
| `Caddyfile` | Serves your domain, redirects `www` to the bare domain |
| `deploy/setup-server.sh` | One-time Ubuntu 24.04 hardening: updates, firewall, fail2ban, Docker, swap, deploy user, SSH keys only |
| `deploy/server.env.example` | Server secrets and SMTP settings for client verification codes |
| `deploy/backup.env.example` | Private Restic and S3-compatible storage credentials |
| `deploy/backup-db.sh` | Nightly PostgreSQL dump, encrypted off-site with Restic; 14-day local retention |
| `deploy/verify-db-backup.sh` | Weekly restore test in a disposable PostgreSQL container |
| `.github/workflows/deploy.yml` | On push to `main`: test the API, build both images, push to GitHub Container Registry, deploy over SSH |

**Recommended plan:** Linode Shared CPU 2 GB (Ubuntu 24.04). It runs the website, API and Postgres together; images are built in GitHub Actions, not on the server.

For an already provisioned host, install Restic and Python before configuring the backup jobs: `sudo apt-get update && sudo apt-get install -y restic python3`.

### One-time setup

1. Create the Linode (Ubuntu 24.04) with your SSH key added.
2. Point your domain's `A` records (`@`, `www`, `careerorch`, `edu`, `wealth`, and `immi`) to the Linode IP. Caddy will provision HTTPS certificates for the root site and all four vertical subdomains. Set the GitHub Actions variable `NEXT_PUBLIC_SITE_URL` to `https://nri360hub.com` (the canonical root domain).
3. Generate a dedicated deploy key pair locally (`ssh-keygen -t ed25519 -N "" -f deploy_key -C nri360-deploy`). Copy the public key and setup script to the server, then run setup with that public key so the deploy account accepts the matching Actions private key:
   `scp deploy/setup-server.sh deploy_key.pub root@<ip>:/root/`
   `ssh root@<ip> 'DEPLOY_SSH_PUBLIC_KEY="$(cat /root/deploy_key.pub)" bash /root/setup-server.sh'`
4. Copy the stack to the server:
   `scp docker-compose.yml Caddyfile deploy/backup-db.sh deploy/verify-db-backup.sh deploy@<ip>:/opt/nri360/`
   `scp deploy/server.env.example deploy@<ip>:/opt/nri360/.env` and fill it in on the server (generate each secret with `openssl rand -hex 32`).
   `scp deploy/backup.env.example deploy@<ip>:/opt/nri360/backup.env`
   Create a dedicated Linode Object Storage bucket and access key. Set `RESTIC_REPOSITORY` to the bucket's region-specific S3 endpoint and prefix, plus `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, and a unique `RESTIC_PASSWORD` (for example, `openssl rand -hex 32`). Quote values containing shell-special characters. Restic encrypts the backup contents before upload. Store the Restic password and object-storage recovery credentials separately from the server.
   Secure the environment file and initialize the remote repository as the deploy user:
   `chmod 600 /opt/nri360/.env`
   `chmod 600 /opt/nri360/backup.env`
   `chmod 700 /opt/nri360/backup-db.sh /opt/nri360/verify-db-backup.sh`
   `mkdir -p /opt/nri360/backups && chmod 700 /opt/nri360/backups`
   `cd /opt/nri360 && set -a && . ./backup.env && set +a && restic init`
   Run `/opt/nri360/backup-db.sh` followed by `/opt/nri360/verify-db-backup.sh` once and confirm the restore test reports success before scheduling recurring jobs.
   Add both schedules with `crontab -e`:
   `30 3 * * * /opt/nri360/backup-db.sh >> /opt/nri360/backups/backup.log 2>&1`
   `0 4 * * 0 /opt/nri360/verify-db-backup.sh >> /opt/nri360/backups/restore-verification.log 2>&1`
5. In GitHub, under Settings > Secrets and variables > Actions:
   - Add repository secrets: `LINODE_HOST` (server IP or hostname, without `https://`), `LINODE_USER` (`deploy`), and `LINODE_SSH_KEY` (the contents of `deploy_key`, not `deploy_key.pub`). The public key from `deploy_key.pub` must be authorized for that user; setup installs it when `DEPLOY_SSH_PUBLIC_KEY` is provided. If deploy already exists, use the Linode console or another admin login to append `deploy_key.pub` to `/home/deploy/.ssh/authorized_keys`, then run `chown -R deploy:deploy /home/deploy/.ssh && chmod 700 /home/deploy/.ssh && chmod 600 /home/deploy/.ssh/authorized_keys`. The workflow validates these secrets are present before publishing production images.
   - Add `GHCR_READ_TOKEN` (a token with `read:packages`) only if the container packages are private; it is not needed for public packages.
   - Set the required Actions variable `NEXT_PUBLIC_SITE_URL` to `https://nri360hub.com`. Production image builds stop with a clear error if it is missing or is not HTTPS.
   - Optional public Actions variables, matching `.env.example`: `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_OFFICE`, `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_PAY_CONSULTATION`, `NEXT_PUBLIC_PAY_CAREER`, `NEXT_PUBLIC_PAY_EB1A`, `NEXT_PUBLIC_PAY_ADMISSIONS`, `NEXT_PUBLIC_PAY_PROPERTY`, `NEXT_PUBLIC_PAY_ADVOCACY`, and `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`.
   - `GITHUB_TOKEN` is provided automatically for publishing images. Keep application secrets such as `POSTGRES_PASSWORD`, `INTERNAL_TOKEN`, SMTP credentials, and client-auth keys only in `/opt/nri360/.env` on the server; do not add them as Actions variables.
6. Pull requests targeting `main` run the web, API, and deployment-script checks without publishing images or connecting to the server. Pushes to `main` run those checks, build and publish both images, then deploy over SSH. Use **Actions > Build and deploy to Linode > Run workflow** on `main` for a manual production deployment. Caddy fetches the HTTPS certificate on first start.

The root domain serves the full NRI360 site. `careerorch.nri360hub.com`, `edu.nri360hub.com`, `wealth.nri360hub.com`, and `immi.nri360hub.com` each open a focused landing page for their vertical while using the same Next.js application and API.

### Day to day

- Deploy: push to `main` (or run the workflow manually).
- Logs: `ssh deploy@<ip> 'cd /opt/nri360 && docker compose logs -f --tail=100'`
- See new intakes: open a tunnel `ssh -L 8000:127.0.0.1:8000 deploy@<ip>`, then
  `curl -H "X-API-Key: <ADMIN_API_KEY>" http://localhost:8000/v1/admin/intakes`
- Mark one contacted: `curl -X PATCH -H "X-API-Key: <key>" -H "Content-Type: application/json" -d '{"status":"contacted"}' http://localhost:8000/v1/admin/intakes/<id>`
- Roll back: set `IMAGE=ghcr.io/<owner>/nri360-site:<older-sha>` in `/opt/nri360/.env`, then `docker compose up -d`.
- Turn on Linode Backups for the server, and add an uptime check (Better Stack or UptimeRobot).

The weekly verification fails if the latest snapshot is older than 26 hours, checks the Restic repository, and restores the encrypted dump into an isolated temporary PostgreSQL container. It imports the SQL and checks the full application table set plus client/intake queries; it does not modify the live database. Review `restore-verification.log` and investigate any failed run. For disaster recovery, restore a snapshot to a fresh PostgreSQL instance and validate it before switching production over; never import a full dump into a populated production database as a routine restore. Keep the Restic password and object-storage recovery credentials outside the server.

`NEXT_PUBLIC_*` values are baked in at build time, so changing them means a new build (push or rerun the workflow). Server-only values in `/opt/nri360/.env` apply after `docker compose up -d`.

## Next steps (Phase 1 to 2)

- Fill placeholders and have an attorney review `lib/legal.ts` and all immigration, investment and tax wording.
- Connect `INTAKE_WEBHOOK_URL` to HubSpot and create the Stripe Payment Links.
- Swap `lib/*.ts` for a CMS (Sanity or Payload) when non-developers need to edit.
- Add the blog and lead magnets under `/resources`.
