# NRI360 overall flow

```mermaid
flowchart TB
  subgraph browser["Browser"]
    visitor["Visitor<br/>/contact"]
    client["Client<br/>/portal"]
    admin["Admin<br/>/admin/login<br/>/admin/consultations"]
  end

  subgraph next["Next.js website<br/>UI and same-origin API proxies"]
    intakeProxy["POST /api/intake"]
    clientProxy["/api/client/*"]
    adminLoginProxy["/api/blog/admin/auth/*"]
    adminRequestsProxy["/api/blog/admin/consultations"]
  end

  subgraph api["FastAPI<br/>Private API; requests from Next.js use INTERNAL_TOKEN"]
    saveIntake["POST /v1/intake"]
    requestCode["POST /v1/client/auth/request-code"]
    verifyCode["POST /v1/client/auth/verify-code"]
    clientRequests["GET /v1/client/submissions<br/>Requires client session"]
    adminAuth["Admin login and session endpoints"]
    adminRequests["GET /v1/admin/consultations<br/>Requires admin session"]
  end

  subgraph database["Database<br/>SQLite locally / PostgreSQL in production"]
    intakeData[("clients<br/>intakes<br/>intake_services")]
    clientAuthData[("client_login_codes<br/>client_sessions")]
    adminAuthData[("admin_users<br/>admin_sessions")]
  end

  smtp["Configured SMTP sender"]

  visitor -->|"Submit consultation inquiry"| intakeProxy
  intakeProxy -->|"INTERNAL_TOKEN"| saveIntake
  saveIntake -->|"Save profile and inquiry"| intakeData
  saveIntake -->|"Success or validation result"| intakeProxy
  intakeProxy --> visitor

  client -->|"Request email code"| clientProxy
  clientProxy -->|"INTERNAL_TOKEN"| requestCode
  requestCode -->|"Store code hash and expiry"| clientAuthData
  requestCode --> smtp
  smtp -->|"One-time code"| client
  client -->|"Submit code"| clientProxy
  clientProxy -->|"INTERNAL_TOKEN"| verifyCode
  verifyCode -->|"Verify and consume code; store session hash"| clientAuthData
  verifyCode -->|"Set HttpOnly cookie"| clientProxy
  clientProxy --> client
  client -->|"Request own submissions with session cookie"| clientProxy
  clientProxy -->|"INTERNAL_TOKEN + client cookie"| clientRequests
  clientRequests -->|"Filter by authenticated client_id"| intakeData
  clientRequests --> clientProxy
  clientProxy --> client

  admin -->|"Submit username and password"| adminLoginProxy
  adminLoginProxy -->|"INTERNAL_TOKEN"| adminAuth
  adminAuth -->|"Verify scrypt hash; store session hash"| adminAuthData
  adminAuth -->|"Set HttpOnly admin cookie"| adminLoginProxy
  adminLoginProxy --> admin
  admin -->|"View inquiries with admin cookie"| adminRequestsProxy
  adminRequestsProxy -->|"INTERNAL_TOKEN + admin cookie"| adminRequests
  adminRequests -->|"Load clients, requests and services"| intakeData
  adminRequests --> adminRequestsProxy
  adminRequestsProxy --> admin
```

The client portal only returns the signed-in client's own submitted request details, services and status. Admin consultation access uses the existing named-admin accounts and sessions. The contact form records inquiries; it does not schedule or confirm appointment times.
