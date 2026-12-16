# NRI360 Website Architecture

This diagram covers the public website, client and admin experiences, API modules, persistence, external integrations, and production deployment. The [overall flow diagram](./overall-flow.md) gives a closer view of intake, client sign-in, and consultation administration.

```mermaid
flowchart TB
  subgraph people["People and entry points"]
    visitor["Public visitor"]
    client["Client<br/>/portal"]
    admin["Named admin<br/>/admin/login, /admin/consultations"]
    blogAdmin["Blog admin<br/>/admin/blog"]
  end

  subgraph edge["Edge and website"]
    caddy["Caddy<br/>HTTPS, www redirect"]
    web["Next.js App Router<br/>shared layout, header, footer, UI"]
    verticalHost["Vertical host routing<br/>careerorch / edu / wealth / immi"]
    pages["Public pages<br/>Home, 10 service details, 5 audiences,<br/>4 vertical landings, 6 plans, about,<br/>contact, 4 resource guides, legal"]
    serviceCatalog["Service catalog (10)<br/>Career, admissions, training/job search,<br/>PR, wealth, advocacy, financial management,<br/>India property, immigration, EB-1A and NIW profile<br/>Summaries, inclusions, steps, FAQs, partners"]
    audiencePages["Audience journeys (5)<br/>F-1/OPT, H-1B professionals, H-4 spouses,<br/>India property owners, returning to India"]
    plans["Packages (6)<br/>Consultation, career, EB-1A, admissions,<br/>property care, financial advocacy"]
    guides["Guides (4)<br/>EB-1A evidence, property rental,<br/>return-to-India timing, H-1B layoff"]
    blogUi["Blog reader<br/>index, article, approved comments"]
    intakeUi["Consultation intake form<br/>service / plan preselection"]
    portalUi["Client portal<br/>email-code sign-in, own requests"]
    consultationUi["Consultation admin<br/>login, inquiry list, status filtering"]
    blogAdminUi["Blog administration<br/>posts, comments, admin accounts"]
    siteContent["Content modules<br/>services, audiences, plans, FAQs,<br/>legal copy, site/navigation config"]
    seo["SEO and accessibility<br/>metadata, ProfessionalService / Service / FAQPage JSON-LD,<br/>sitemap, robots, not-found, skip link, security headers"]
    apiRoutes["Same-origin API routes<br/>/api/intake, /api/client/*,<br/>/api/blog/* incl. admin consultations"]
  end

  subgraph backend["Private FastAPI backend"]
    backendRuntime["FastAPI application<br/>router registration, validation errors"]
    internalAuth["Internal-token guard<br/>intake, client, blog reader and admin login"]
    adminSession["Named-admin session guard"]
    intakeApi["Intake module<br/>validate, rate-limit, honeypot,<br/>sensitive-data checks, persist"]
    clientApi["Client portal module<br/>request/verify one-time code,<br/>session, own submissions, logout"]
    consultationApi["Consultations module<br/>named-admin session, list/filter requests"]
    legacyApi["Legacy intake admin API<br/>list/filter and update status<br/>X-API-Key"]
    blogApi["Blog reader API<br/>published posts, approved comments,<br/>submit pending comment"]
    blogAuthApi["Admin auth API<br/>login, session identity, logout"]
    blogAdminApi["Blog admin API<br/>session-protected posts, comment moderation,<br/>super-admin account management"]
    health["Health check<br/>database connectivity"]
  end

  subgraph data["Persistence"]
    postgres[("PostgreSQL<br/>production")]
    sqlite[("SQLite<br/>local API development")]
    models["Core records<br/>clients, intakes, intake_services"]
    authRecords["Auth records<br/>client login codes/sessions,<br/>admin users/sessions"]
    blogRecords["Blog records<br/>posts, comments"]
    localJson[("Standalone intake fallback<br/>backend/nri360-local.json")]
  end

  subgraph external["External services and deployment"]
    smtp["SMTP provider<br/>client sign-in codes"]
    webhook["Optional intake webhook<br/>minimal event from API;<br/>standalone fallback can forward intake"]
    stripe["Stripe Payment Links<br/>pricing plans"]
    booking["Optional booking link<br/>configured URL"]
    analytics["Optional Plausible analytics"]
    ghActions["GitHub Actions<br/>test, build, publish, deploy"]
    registry["GitHub Container Registry"]
    server["Production Docker host<br/>Docker Compose"]
    backups["Nightly pg_dump<br/>Restic-encrypted S3 copy<br/>weekly restore verification"]
  end

  visitor --> caddy --> web
  client --> caddy
  admin --> caddy
  blogAdmin --> caddy
  web --> verticalHost --> pages
  web --> pages
  pages --> serviceCatalog
  pages --> audiencePages
  pages --> plans
  pages --> guides
  web --> blogUi
  web --> intakeUi
  web --> portalUi
  web --> consultationUi
  web --> blogAdminUi
  web --> siteContent
  web --> seo
  web --> apiRoutes

  pages --> intakeUi
  pages --> stripe
  pages --> booking
  blogUi --> apiRoutes
  intakeUi --> apiRoutes
  portalUi --> apiRoutes
  consultationUi --> apiRoutes
  blogAdminUi --> apiRoutes
  web --> analytics

  apiRoutes -->|"server-side requests"| backendRuntime
  backendRuntime --> internalAuth
  internalAuth --> intakeApi
  internalAuth --> clientApi
  internalAuth --> blogApi
  internalAuth --> blogAuthApi
  backendRuntime --> consultationApi
  backendRuntime --> legacyApi
  backendRuntime --> blogAdminApi
  adminSession --> consultationApi
  adminSession --> blogAdminApi
  legacyApi --> models

  intakeApi --> models
  intakeApi --> webhook
  clientApi --> authRecords
  clientApi --> smtp
  clientApi --> models
  adminSession --> authRecords
  consultationApi --> models
  blogApi --> blogRecords
  blogAuthApi --> authRecords
  blogAdminApi --> blogRecords
  blogAdminApi --> authRecords
  health --> postgres

  models --> postgres
  authRecords --> postgres
  blogRecords --> postgres
  postgres -. "local development" .-> sqlite
  intakeUi -. "API not configured" .-> localJson
  localJson -. "optional fallback forwarding" .-> webhook

  ghActions --> registry
  registry -->|"container images"| server
  server --> caddy
  server --> web
  server --> backendRuntime
  server --> postgres
  caddy -->|"reverse proxy"| web
  web -->|"private service network"| backendRuntime
  backendRuntime --> postgres
  postgres --> backups
```

## Module notes

- The four vertical subdomains rewrite to focused landing pages in the same Next.js application; they do not represent separate deployments.
- The website proxies backend calls server-side. The FastAPI service is not exposed as a public website endpoint; production binds it to localhost for operational access.
- Client and named-admin sessions are cookie-based. The client portal only returns the signed-in client's submissions. Blog comments are pending until approved by an admin.
- Pricing links, booking, analytics, email delivery, and intake webhooks are optional environment-configured integrations.
- For standalone/local intake, the website can persist client and submission data to the ignored JSON file. When the backend is used locally, it supports SQLite; production uses PostgreSQL.
- Production runs Caddy, the Next.js website, FastAPI, and PostgreSQL in Docker Compose. GitHub Actions builds and publishes the images; Restic encrypts database dumps before off-site storage, and a weekly job restores a copy into an isolated PostgreSQL container for verification.
