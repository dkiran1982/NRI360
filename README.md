# NRI360 website and API

- **Website** (this folder): Next.js (App Router), TypeScript, Tailwind CSS.
- **API** (`backend/`): Python FastAPI + PostgreSQL, see `backend/README.md`.

```
visitor -> Caddy (HTTPS) -> Next.js web -> FastAPI api -> Postgres
```

For the detailed intake, client sign-in and admin inquiry paths, see the [overall flow diagram](./docs/overall-flow.md).
For the full module and deployment view, see the [website architecture diagram](./docs/site-architecture.md).

The website's `/api/intake` validates the form, then forwards it to the API with a shared `INTERNAL_TOKEN`. The API is never exposed to the internet.

The blog uses the same private API. Readers can submit comments, which remain pending until an administrator approves them. Named administrators sign in at `/admin/blog`. For local development or Linode instructions to create the initial owner account, see [Set up the first owner account](backend/README.md#set-up-the-first-owner-account). Passwords are hashed and no default credentials are shipped. `ADMIN_API_KEY` remains only for the legacy intake-management API.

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
## Deploy to Linode (native systemd; no Docker)

The production workflow builds the website on GitHub-hosted runners, then deploys it through a GitHub Actions self-hosted runner installed on the Linode. The Linode runs Next.js, FastAPI, PostgreSQL, and Caddy as native services. Deployment does not use SSH keys, but the runner must be registered and authenticated with GitHub.

| File | Purpose |
|---|---|
| `deploy/setup-server.sh` | One-time Ubuntu setup: Node.js 22+, Python 3.12+, PostgreSQL, Caddy, SSH hardening, and systemd services |
| `deploy/server.env.example` | Documents optional server settings; setup generates the required secrets in `/opt/nri360/.env` |
| `deploy/backup.env.example` | Restic and S3-compatible storage credentials |
| `deploy/backup-db.sh` | PostgreSQL backup encrypted off-site with Restic; keeps 14 days of local dumps |
| `deploy/verify-db-backup.sh` | Restores a dump into a temporary local PostgreSQL database and checks application tables |
| `.github/workflows/deploy.yml` | Tests and builds on GitHub-hosted runners; deploys locally on the labeled Linode runner, migrates PostgreSQL, restarts systemd services, and checks health |

**Recommended plan:** Linode Shared CPU 2 GB with Ubuntu 24.04 LTS or newer. Builds run in GitHub Actions, so Docker is not required on the server.

### One-time setup

1. Create the Linode and point the `A` records for `@`, `www`, `careerorch`, `edu`, `wealth`, and `immi` to its IP. Caddy provisions HTTPS for the root domain and vertical subdomains.
2. From the Linode Lish console or an existing admin session, run `deploy/setup-server.sh` as root. It creates the `deploy` account, PostgreSQL roles, systemd services, and application secrets, and disables root/password SSH login. You may set `DEPLOY_SSH_PUBLIC_KEY` to a separate administrator public key; omit it for console-only administration. This key is not used by GitHub Actions. Retain Lish access.
3. In GitHub, open **Settings > Actions > Runners > New self-hosted runner**, select **Linux** and **x64**. From the Linode root console, switch to user `deploy` with `sudo -iu deploy`, then create and enter `~/actions-runner`. Run GitHub's displayed download/extract commands there and configure the runner for this repository with the label `nri360-linode`, using the one-time registration token shown by GitHub. Install and start it as a service from a root console:
   `sudo /home/deploy/actions-runner/svc.sh install deploy`
   `sudo /home/deploy/actions-runner/svc.sh start`
   Confirm the runner appears online with the `nri360-linode` label. The registration token expires; do not store or share it. The runner needs outbound HTTPS access to GitHub.
4. Protect `main` and restrict changes to trusted maintainers. The deployment job runs repository workflow code on the Linode as `deploy`; pull-request tests remain on GitHub-hosted runners and must not be changed to use the self-hosted runner. If this repository is public, do not expose the runner to fork pull requests; use GitHub runner/workflow access restrictions or a private deployment repository.
5. Under **Settings > Secrets and variables > Actions**, set the required variable `NEXT_PUBLIC_SITE_URL` to an HTTPS URL. Optional public build variables are `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_OFFICE`, `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_PAY_CONSULTATION`, `NEXT_PUBLIC_PAY_CAREER`, `NEXT_PUBLIC_PAY_EB1A`, `NEXT_PUBLIC_PAY_ADMISSIONS`, `NEXT_PUBLIC_PAY_PROPERTY`, `NEXT_PUBLIC_PAY_ADVOCACY`, and `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`. No `LINODE_HOST`, `LINODE_USER`, or `LINODE_SSH_KEY` secrets are needed.
6. Push to `main` or run **Actions > Build and deploy to Linode**. The deployment job runs on the online Linode runner, applies migrations, restarts the services, and checks health. It retains the three latest releases and restores the previous release automatically if post-deploy health checks fail. Database migrations themselves are not rolled back; keep migrations backward-compatible.
7. Configure optional mail settings with `sudoedit /opt/nri360/.env`, then restart the API with `sudo systemctl restart nri360-api.service`. The workflow installs the backup scripts after a successful deployment. Configure `/opt/nri360/backup.env` from the Linode console as `deploy`: add the Linode Object Storage S3 endpoint, credentials, region, and a unique `RESTIC_PASSWORD`; quote shell-special characters. Keep the Restic password and storage recovery credentials somewhere separate from the server. Run `cd /opt/nri360 && set -a && . ./backup.env && set +a && restic init`, then run both backup scripts after the first successful deployment. Schedule them with `crontab -e`:
   `30 3 * * * /opt/nri360/backup-db.sh >> /opt/nri360/backups/backup.log 2>&1`
   `0 4 * * 0 /opt/nri360/verify-db-backup.sh >> /opt/nri360/backups/restore-verification.log 2>&1`

### Day to day

- Deploy: push to `main` or run the workflow manually.
- Logs: from the Linode console or a separate administrator session, run `sudo journalctl -u nri360-web.service -f`, `sudo journalctl -u nri360-api.service -f`, or `sudo journalctl -u caddy.service -f`.
- See new intakes: from the Linode console, query `http://127.0.0.1:8000/v1/admin/intakes` with the configured `ADMIN_API_KEY`.
- Roll back manually from the Linode console by selecting the previous directory under `/opt/nri360/releases`, repointing `/opt/nri360/current`, and restarting `nri360-api.service` and `nri360-web.service`. Keep Linode Backups enabled and add an uptime check.

The weekly verification fails if the latest snapshot is older than 26 hours, checks the Restic repository, and restores the encrypted dump into a temporary local PostgreSQL database. It checks the application tables and client/intake queries without modifying production data. Review `restore-verification.log` after each run. For disaster recovery, restore a snapshot to a fresh PostgreSQL instance and validate it before switching production over.

`NEXT_PUBLIC_*` values are baked in at build time, so changing them requires a new build. Server-only values in `/opt/nri360/.env` are read by systemd when the API service starts.

## Next steps (Phase 1 to 2)

- Fill placeholders and have an attorney review `lib/legal.ts` and all immigration, investment and tax wording.
- Connect `INTAKE_WEBHOOK_URL` to HubSpot and create the Stripe Payment Links.
- Swap `lib/*.ts` for a CMS (Sanity or Payload) when non-developers need to edit.
- Add the blog and lead magnets under `/resources`.
