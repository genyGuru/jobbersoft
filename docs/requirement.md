# Jobbersoft Careers Platform — Requirements

Living document for product requirements. **Start with the MVP below**; add items to [Future requirements](#future-requirements) as needs come up.

**Related:** Technical design → [`ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## Product summary

| Item | Value |
|------|--------|
| **Product** | Company careers / job application site (Greenhouse-style, simplified) |
| **Company** | Jobbersoft |
| **Users** | Candidates (public), recruiters/admins (internal) |
| **Apps** | `apps/web` (public), `apps/admin` (internal) |
| **Database (v1)** | SQLite via Prisma |

---

## Principles

1. **Simple first** — Ship the smallest set that lets someone browse jobs and apply, and lets staff post jobs and see applications.
2. **Two apps** — Public site has no admin features; admin site is login-protected.
3. **Iterate** — Do not build analytics, email, custom questions, or PostgreSQL until explicitly requested.
4. **Requirements drive code** — When adding a feature, add a line under Future requirements (or promote it into MVP scope) before implementing.

---

## MVP scope (v1 — build this first)

### Public site (`apps/web`)

| ID | Requirement | Notes |
|----|-------------|--------|
| W-1 | Careers home lists **open** jobs only | Title, department, location, employment type |
| W-2 | Job detail page by **slug** | Description (markdown rendered), Apply button |
| W-3 | Apply form for an open job | See [Application fields](#application-fields-mvp) |
| W-4 | Success page after submit | Clear confirmation message |
| W-5 | Cannot apply to draft/closed jobs | Show appropriate message if job not open |
| W-6 | Basic Jobbersoft branding | Logo/name, simple layout, mobile-friendly |

### Admin site (`apps/admin`)

| ID | Requirement | Notes |
|----|-------------|--------|
| A-1 | Admin login required for all pages except login | Email + password (single admin user OK for v1) |
| A-2 | List all jobs | Show status: Draft / Open / Closed |
| A-3 | Create job | Title, slug, department, location, employment type, description (markdown) |
| A-4 | Edit job | Same fields as create |
| A-5 | Change job status | Draft → Open → Closed |
| A-6 | List applications | Newest first; show job title, applicant name, email, date |
| A-7 | View application detail | All submitted fields + download/view resume |
| A-8 | Update application status | New → Reviewing → Rejected / Hired |

### Data & files

| ID | Requirement | Notes |
|----|-------------|--------|
| D-1 | Persist jobs and applications in SQLite | Shared Prisma schema in `packages/database` |
| D-2 | Resume upload on apply | PDF only; max size TBD (default **5 MB**) |
| D-3 | Store resume on disk in dev | Path stored on `Application`; see architecture |
| D-4 | Seed script | At least one admin user + sample open job(s) for local dev |

### Non-functional (MVP)

| ID | Requirement | Notes |
|----|-------------|--------|
| N-1 | Form validation | Shared Zod schemas in `packages/shared` |
| N-2 | Readable errors on public forms | Inline field errors |
| N-3 | Local dev: web `:3000`, admin `:3001` | Documented in README when scaffold exists |

---

### Application fields (MVP)

| Field | Required |
|-------|----------|
| First name | Yes |
| Last name | Yes |
| Email | Yes |
| Phone | No |
| Resume (PDF) | Yes |
| LinkedIn URL | No |
| Cover letter / message | No (optional textarea OK) |

**Not in MVP:** per-job custom questions, multi-step wizard, save draft, candidate accounts.

---

### Job fields (MVP)

| Field | Required |
|-------|----------|
| Title | Yes |
| Slug | Yes (unique; auto-generate from title OK) |
| Department | Yes |
| Location | Yes (e.g. "Remote", "New York, NY") |
| Employment type | Yes (Full-time, Part-time, Contract, Internship) |
| Description | Yes (markdown) |
| Status | Yes (Draft / Open / Closed) |

---

## Out of scope for MVP (do not build yet)

| Area | Deferred to |
|------|-------------|
| Email notifications (applicant or team) | Future |
| Per-job custom questions | Future |
| PostgreSQL / production deploy | Future |
| Cloud resume storage (S3/R2) | Future |
| Search/filter on careers page (beyond listing all open jobs) | Future |
| Analytics (views, conversion) | Future |
| CSV export | Future |
| Multiple admin roles / permissions | Future |
| Rate limiting / CAPTCHA | Future |
| SEO beyond basic page titles | Future |
| Rich text WYSIWYG editor | Future (markdown in admin is enough for v1) |

---

## Acceptance criteria (MVP done when…)

- [ ] Candidate can open careers page and see only **Open** jobs.
- [ ] Candidate can open a job, submit the apply form with a PDF resume, and see a success page.
- [ ] Application appears in admin list with correct job and applicant info.
- [ ] Admin can log in, create a job as Draft, publish as Open, and see it on the public site.
- [ ] Admin can close a job; it disappears from public list and apply is blocked.
- [ ] Admin can open an application and download/view the resume.
- [ ] Admin can change application status (New → Reviewing → Rejected or Hired).
- [ ] Fresh clone + migrate + seed allows reproducing the above locally.

---

## Future requirements

_Add new items here. When ready to implement, move to a version section (e.g. v1.1) or expand MVP with your approval._

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| — | *(none yet — add below)* | — | — |

### Template (copy when adding)

```markdown
| F-001 | Short title | Description. Acceptance: … | P1 / P2 / P3 | Planned / In progress / Done |
```

---

## Version log

| Version | Date | Summary |
|---------|------|---------|
| **v1 (MVP)** | 2026-05-28 | Initial basic careers + apply + admin jobs/applications |
| v1.1+ | — | Items promoted from Future requirements |

---

## Open questions

Answer when you add requirements or before related implementation.

| # | Question | Decision |
|---|----------|----------|
| 1 | Public URL pattern: subdomain vs `/careers` on main site? | TBD |
| 2 | Default admin credentials for local seed only? | TBD |
| 3 | Cover letter in MVP: include optional field or skip entirely? | Optional textarea (in MVP fields) |

---

## How to update this doc

1. Add rows under **Future requirements** with a unique `F-###` id.
2. When prioritizing, copy the row into **Version log** or a new `## v1.1` section with full acceptance criteria.
3. Keep **Out of scope** in sync so MVP stays small.
4. Link large technical changes in `ARCHITECTURE.md` if structure changes.
