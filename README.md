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
npm run db:reset    # wipe DB + seed (or db:push + db:seed)
```

## Development

Run in **two terminals** (or use two panes):

```bash
npm run dev:web    # http://localhost:3000
npm run dev:admin  # http://localhost:3001
```

If you see **`Cannot find module './XXX.js'`** after editing code (stale Next.js cache), stop the dev server and run:

```bash
npm run dev:web:clean    # or dev:admin:clean
```

Or clear cache only: `npm run clean:next`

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
| `npm run dev:web` / `dev:admin` | Run careers or admin app |
| `npm run dev:web:clean` / `dev:admin:clean` | Delete `.next` cache, then start dev (fixes missing chunk errors) |
| `npm run clean:next` | Remove `.next` in both apps |
| `npm run build` | Build all apps |
| `npm run db:push` | Apply schema to SQLite |
| `npm run db:reset` | Wipe DB and reseed (30 sample jobs) |
| `npm run db:seed` | Seed without wipe |

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Requirements](./docs/requirement.md)
