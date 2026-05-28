# Jobbersoft Careers Platform

Greenhouse-style careers site for **Jobbersoft**: public job listings + apply flow, and an internal admin for jobs and applications.

## Stack

- **Monorepo:** pnpm + Turborepo
- **Apps:** Next.js 15 (`apps/web` public, `apps/admin` internal)
- **Database:** SQLite (Prisma) — PostgreSQL-ready later
- **Shared:** `@jobbersoft/database`, `@jobbersoft/shared`

## Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 9+

## Setup

```bash
npm install
npm run db:push
npm run db:seed
```

## Development

Run in **two terminals** (or use two panes):

```bash
npm run dev:web    # http://localhost:3000
npm run dev:admin  # http://localhost:3001
```

| App | URL | Purpose |
|-----|-----|---------|
| **web** | http://localhost:3000 | Public careers & apply |
| **admin** | http://localhost:3001 | Jobs & applications |

### Default admin login (seed)

- **Email:** `admin@jobbersoft.com`
- **Password:** `admin123`

Change these before any production use.

## Project structure

```
apps/web/          Public careers site
apps/admin/        Admin dashboard
packages/database/ Prisma schema & client
packages/shared/   Zod schemas & constants
uploads/           Resume files (local dev, gitignored)
data/              SQLite DB (gitignored)
docs/              Architecture & requirements
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run web + admin |
| `pnpm build` | Build all apps |
| `pnpm db:push` | Apply schema to SQLite |
| `pnpm db:migrate` | Create migration (dev) |
| `pnpm db:seed` | Seed admin + sample jobs |

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Requirements](./docs/requirement.md)
