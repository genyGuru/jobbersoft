# Jobbersoft Careers Platform — Architecture

A Greenhouse-style hiring platform for **Jobbersoft**: public careers site + internal admin, built as a **monorepo** with two Next.js apps and one shared database layer.

**Product scope:** [`requirement.md`](./requirement.md) (MVP + future backlog)

---

## Goals

| Goal | Approach |
|------|----------|
| Simple, user-friendly apply flow | Dedicated **public** app, minimal steps |
| Safe internal tooling | Separate **admin** app, auth required |
| Fast local development | **SQLite** via Prisma |
| Production-ready later | Same Prisma schema → **PostgreSQL** (env switch only) |
| No duplicate business logic | Shared `database`, `shared`, optional `ui` packages |

---

## High-level system view

```mermaid
flowchart TB
  subgraph public["apps/web — Public careers (port 3000)"]
    W1["/careers — job list"]
    W2["/careers/[slug] — job detail"]
    W3["/careers/[slug]/apply — application"]
    W4["API: jobs (read), applications (create)"]
  end

  subgraph admin["apps/admin — Admin (port 3001)"]
    A1["/login"]
    A2["/jobs — CRUD"]
    A3["/applications — inbox"]
    A4["API: jobs, applications, auth"]
  end

  subgraph packages["packages/"]
    DB["@jobbersoft/database — Prisma + client"]
    SH["@jobbersoft/shared — types, Zod schemas"]
    UI["@jobbersoft/ui — shared components (optional)"]
  end

  subgraph storage["Storage"]
    SQL[("SQLite (dev) / PostgreSQL (prod)")]
    FILES["Resume files — local /uploads (dev), S3/R2 (prod)"]
  end

  public --> DB
  admin --> DB
  public --> SH
  admin --> SH
  public --> UI
  admin --> UI
  DB --> SQL
  W4 --> FILES
  A4 --> FILES
```

**Principle:** Two apps, one database schema, one source of truth. Public app can only **read** open jobs and **create** applications. Admin app has full CRUD and status management.

---

## Repository layout (monorepo)

```
jobbersoft/
├── apps/
│   ├── web/                    # Public careers site (candidates)
│   │   ├── app/                # Next.js App Router
│   │   ├── components/
│   │   ├── lib/                # App-specific helpers
│   │   └── package.json
│   │
│   └── admin/                  # Internal admin (recruiters)
│       ├── app/
│       ├── components/
│       ├── lib/
│       └── package.json
│
├── packages/
│   ├── database/               # Prisma schema, migrations, client export
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── src/
│   │       └── index.ts        # export prisma singleton
│   │
│   ├── shared/                 # Cross-app contracts
│   │   └── src/
│   │       ├── schemas/        # Zod: job, application, etc.
│   │       ├── types/
│   │       └── constants.ts    # enums mirrored from DB
│   │
│   └── ui/                     # Optional: Button, Input, Layout shells
│       └── src/
│
├── uploads/                    # Dev-only resume storage (gitignored)
├── docs/
│   └── ARCHITECTURE.md         # This file
├── package.json                # Workspace root (pnpm recommended)
├── pnpm-workspace.yaml
└── turbo.json                  # Optional: parallel dev/build
```

**Tooling:** `pnpm` workspaces + Turborepo (optional) for `dev`, `build`, `db:migrate`.

---

## Applications

### `apps/web` — Public (candidate-facing)

| Concern | Decision |
|---------|----------|
| **Audience** | Job seekers, no login |
| **Default route** | `/careers` |
| **Auth** | None for v1 |
| **Port** | `3000` |
| **Deploy URL** | `careers.jobbersoft.com` or `jobbersoft.com/careers` |

**Routes (App Router):**

| Route | Purpose |
|-------|---------|
| `/` | Redirect → `/careers` or marketing landing |
| `/careers` | List open jobs (filter: department, location) |
| `/careers/[slug]` | Job detail + Apply CTA |
| `/careers/[slug]/apply` | Application form |
| `/careers/[slug]/apply/success` | Confirmation |

**API routes (Route Handlers):**

| Method | Path | Access |
|--------|------|--------|
| `GET` | `/api/jobs` | List `status = OPEN` jobs |
| `GET` | `/api/jobs/[slug]` | Single open job |
| `POST` | `/api/applications` | Submit application + resume |

**Security (public API):**

- Rate limit by IP (e.g. Upstash or middleware)
- Validate with `@jobbersoft/shared` Zod schemas
- Never expose draft/closed jobs or other candidates’ data
- Sanitize file uploads (PDF only, max size, virus scan later)

---

### `apps/admin` — Internal (recruiter-facing)

| Concern | Decision |
|---------|----------|
| **Audience** | Jobbersoft hiring team |
| **Auth** | Required on all routes except `/login` |
| **Port** | `3001` |
| **Deploy URL** | `admin.jobbersoft.com` (not linked from public site) |

**Routes:**

| Route | Purpose |
|-------|---------|
| `/login` | Admin sign-in |
| `/` | Dashboard (counts: open jobs, new applications) |
| `/jobs` | Job list |
| `/jobs/new`, `/jobs/[id]/edit` | Create / edit job |
| `/applications` | All applications (filter by job, status) |
| `/applications/[id]` | Application detail + resume download |

**API routes:**

| Method | Path | Access |
|--------|------|--------|
| `*` | `/api/jobs` | CRUD (admin only) |
| `*` | `/api/applications` | List, update status (admin only) |
| `GET` | `/api/applications/[id]/resume` | Signed download URL or stream |

**Auth (v1 recommendation):**

- **NextAuth.js (Auth.js)** with Credentials or Email provider
- Session stored in HTTP-only cookie
- Middleware protects `/admin` routes and `/api/*` except auth callbacks
- `User` table in DB with `role`: `ADMIN` | `RECRUITER`

---

## Shared packages

### `@jobbersoft/database`

- Owns **Prisma schema**, migrations, and `PrismaClient` singleton
- Both apps depend on this package only for DB access (no raw SQL in apps)
- Scripts: `db:generate`, `db:migrate`, `db:push`, `db:seed`

### `@jobbersoft/shared`

- Zod schemas used by **both** form validation and API handlers
- Shared TypeScript types inferred from Zod
- Constants: `JobStatus`, `ApplicationStatus`, `EmploymentType`
- Keeps public and admin in sync without duplicating validation

### `@jobbersoft/ui` (optional for v1)

- Design tokens, `Button`, `Input`, `Select`, layout primitives
- Public app can feel marketing-polished; admin can be denser tables/forms
- Split themes: `web` vs `admin` variant if needed later

---

## Data model

```mermaid
erDiagram
  User ||--o{ Job : "created_by"
  Job ||--o{ Application : "has"
  Job ||--o{ JobQuestion : "has"

  User {
    string id PK
    string email UK
    string name
    string password_hash
    enum role
    datetime created_at
  }

  Job {
    string id PK
    string slug UK
    string title
    string department
    string location
    enum employment_type
    text description_md
    enum status
    datetime published_at
    string created_by_id FK
    datetime created_at
    datetime updated_at
  }

  JobQuestion {
    string id PK
    string job_id FK
    int sort_order
    string label
    enum type
    boolean required
  }

  Application {
    string id PK
    string job_id FK
    string first_name
    string last_name
    string email
    string phone
    string resume_path
    string linkedin_url
    json answers
    enum status
    datetime created_at
  }
```

### Enums

| Enum | Values |
|------|--------|
| `JobStatus` | `DRAFT`, `OPEN`, `CLOSED` |
| `ApplicationStatus` | `NEW`, `REVIEWING`, `REJECTED`, `HIRED` |
| `EmploymentType` | `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP` |
| `QuestionType` | `TEXT`, `TEXTAREA`, `YES_NO`, `SELECT` |
| `UserRole` | `ADMIN`, `RECRUITER` |

### Indexes (important for performance)

- `Job`: `(status)`, `(slug)`, `(published_at DESC)`
- `Application`: `(job_id)`, `(status)`, `(created_at DESC)`, `(email)`

---

## SQLite now → PostgreSQL later

Prisma supports one schema with provider switch via environment.

**`packages/database/prisma/schema.prisma` (pattern):**

```prisma
datasource db {
  provider = "sqlite"   // override via env in production
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
```

| Environment | `DATABASE_URL` | Provider |
|-------------|----------------|----------|
| Local dev | `file:../../data/jobbersoft.db` | sqlite |
| Production | `postgresql://...` | postgresql |

**Migration strategy:**

1. Develop with SQLite (`prisma migrate dev`)
2. Before first prod deploy: test against PostgreSQL locally (Docker)
3. Run `prisma migrate deploy` on PostgreSQL
4. Avoid SQLite-specific types (use `String`, `DateTime`, `Json` — portable)

**Caveats when switching:**

- SQLite has no native enums → Prisma maps enums to strings (fine)
- File paths for resumes: use same abstraction (`StorageService`) so dev uses disk, prod uses object storage
- Do not rely on SQLite full-text search; use simple `contains` or add Postgres FTS in phase 2

---

## Resume & file storage

```mermaid
flowchart LR
  UP[Upload in web app] --> VAL[Validate PDF/size]
  VAL --> STORE[StorageService]
  STORE --> DEV["Local: /uploads/{jobId}/{uuid}.pdf"]
  STORE --> PROD["Prod: S3/R2 bucket"]
  STORE --> DB["Application.resume_path"]
```

| Layer | Dev (SQLite) | Prod (PostgreSQL) |
|-------|--------------|-------------------|
| Path stored in DB | Relative key e.g. `applications/abc/resume.pdf` | Same key in bucket |
| Serving | Admin API reads file and streams | Presigned URL (recommended) |

Public app **never** serves resume files directly.

---

## Request flows

### Apply for a job (candidate)

```mermaid
sequenceDiagram
  participant C as Candidate
  participant W as apps/web
  participant S as shared Zod
  participant D as database
  participant F as File storage

  C->>W: POST /careers/[slug]/apply
  W->>S: validate payload
  W->>D: find Job by slug, status OPEN
  W->>F: store resume
  W->>D: create Application
  W->>C: redirect success page
  Note over W: optional: queue email to hiring team
```

### Publish a job (recruiter)

```mermaid
sequenceDiagram
  participant R as Recruiter
  participant A as apps/admin
  participant D as database

  R->>A: POST /api/jobs (session required)
  A->>D: create Job (DRAFT)
  R->>A: PATCH status OPEN, set published_at
  A->>D: update Job
  Note over A,D: Job visible on web GET /api/jobs
```

---

## Cross-app boundaries

| Rule | Public `web` | Admin `admin` |
|------|--------------|---------------|
| Read open jobs | Yes | Yes (all statuses) |
| Create application | Yes | No (unless manual add in v2) |
| Create/edit jobs | No | Yes |
| View all applications | No | Yes |
| Change application status | No | Yes |
| Access resume files | No | Yes |

**Do not** share cookies/sessions between apps. Different origins in production (`careers.*` vs `admin.*`).

**Optional:** If you need a single domain later, use path-based routing behind a reverse proxy — still keep two Next.js builds for clearer security boundaries.

---

## Environment variables

### Root / `packages/database`

| Variable | Example | Used by |
|----------|---------|---------|
| `DATABASE_URL` | `file:./data/jobbersoft.db` | Prisma |

### `apps/web`

| Variable | Example |
|----------|---------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` |
| `UPLOAD_DIR` | `../../uploads` |
| `MAX_RESUME_MB` | `5` |

### `apps/admin`

| Variable | Example |
|----------|---------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3001` |
| `AUTH_SECRET` | random 32+ chars |
| `UPLOAD_DIR` | `../../uploads` (same as web in dev) |

### Production (later)

| Variable | Example |
|----------|---------|
| `DATABASE_URL` | `postgresql://...` |
| `S3_BUCKET`, `S3_REGION`, keys | object storage |
| `RESEND_API_KEY` | application emails |

---

## Local development workflow

```bash
# Install
pnpm install

# DB (from packages/database)
pnpm db:migrate
pnpm db:seed          # sample jobs + admin user

# Run both apps
pnpm dev              # turbo: web :3000 + admin :3001
```

**Seed data (suggested):**

- 1 admin user (`admin@jobbersoft.com`)
- 3–5 sample jobs (mix of OPEN / DRAFT / CLOSED)
- 0–2 sample applications

---

## Deployment (target, not v1)

| App | Host | Notes |
|-----|------|-------|
| `web` | Vercel | Public, edge-friendly |
| `admin` | Vercel (separate project) | IP allowlist or SSO later |
| DB | Neon / Supabase / RDS | PostgreSQL |
| Files | Cloudflare R2 / AWS S3 | Presigned downloads |

CI: migrate DB → build both apps → deploy. Run Prisma migrate in CI before app deploy.

---

## Phased delivery (aligned with this architecture)

| Phase | Scope |
|-------|--------|
| **1** | Monorepo scaffold, Prisma + SQLite, `web` careers list/detail/apply, `admin` auth + job CRUD |
| **2** | Applications inbox, status updates, resume download, seed + polish UI |
| **3** | Per-job questions (`JobQuestion`), email notifications |
| **4** | PostgreSQL migration, S3 resumes, production deploy |
| **5** | Analytics, CSV export, rate limits, audit log |

---

## Tech choices summary

| Layer | Choice |
|-------|--------|
| Monorepo | pnpm workspaces (+ Turborepo optional) |
| Framework | Next.js 15 App Router (both apps) |
| ORM | Prisma |
| DB (dev) | SQLite |
| DB (prod) | PostgreSQL |
| Validation | Zod in `@jobbersoft/shared` |
| Styling | Tailwind CSS |
| Admin auth | Auth.js (NextAuth) |
| Forms | React Hook Form + Zod resolver |

---

## Open decisions (pick when implementing)

1. **Subdomain vs path:** `careers.jobbersoft.com` + `admin.jobbersoft.com` (recommended) vs single domain
2. **Admin auth:** Email/password only vs Google Workspace OAuth
3. **Rich text:** Markdown in DB for job descriptions (recommended) vs WYSIWYG editor in admin
4. **Email:** Sync on apply (v1) vs background job queue (v2)

---

## Next step

Scaffold the monorepo: root `package.json`, `apps/web`, `apps/admin`, `packages/database` with Prisma schema above, and `packages/shared` with initial Zod schemas.
