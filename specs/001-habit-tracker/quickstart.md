# Quickstart: Habit Building Tracker (001-habit-tracker)

**Branch**: `001-habit-tracker`
**Date**: 2026-02-23

---

## Prerequisites

- **Node.js** 20 or later (project uses v24.12.0)
- **npm** 10 or later
- No external services required — everything runs locally

---

## First-Time Setup

### 1. Install dependencies

```bash
npm install
```

This installs all runtime and dev dependencies including Drizzle ORM, better-sqlite3,
and Vitest.

### 2. Initialise the database

```bash
npm run db:push
```

This reads `lib/db/schema.ts` via Drizzle Kit and creates `habits.db` at the project
root (or the path in `DATABASE_URL`) with the correct table structure.

> **Tip**: Run `npm run db:studio` to open Drizzle Studio — a visual browser for your
> local SQLite database on http://local.drizzle.studio

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

Create a `.env.local` file at the project root to override defaults:

```env
# Path to the SQLite database file (default: ./habits.db)
DATABASE_URL=./habits.db
```

The default value works out of the box. Only override if you need the DB file in a
different location (e.g., a shared network drive or a test-isolated path).

> `habits.db` is git-ignored. Each developer has their own local database.

---

## Available Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev` | Start dev server with hot reload |
| `build` | `next build` | Production build |
| `start` | `next start` | Run production build locally |
| `lint` | `eslint` | Run ESLint across all source files |
| `test` | `vitest` | Run test suite in watch mode |
| `test:run` | `vitest run` | Run tests once (CI mode) |
| `test:coverage` | `vitest run --coverage` | Run tests with coverage report |
| `db:push` | `drizzle-kit push` | Apply schema changes to local DB (dev) |
| `db:generate` | `drizzle-kit generate` | Generate migration files |
| `db:migrate` | `drizzle-kit migrate` | Run pending migrations |
| `db:studio` | `drizzle-kit studio` | Open Drizzle Studio |

> Add `db:push`, `db:generate`, `db:migrate`, `db:studio`, `test`, `test:run`, and
> `test:coverage` to `package.json` scripts as part of implementation.

---

## Key File Locations

| Path | Description |
|------|-------------|
| `app/page.tsx` | Dashboard — Server Component, fetches all habits |
| `app/_actions/habits.ts` | Server Actions: `createHabit`, `checkInHabit`, `deleteHabit` |
| `lib/db/schema.ts` | Drizzle schema for `habits` and `check_ins` tables |
| `lib/db/index.ts` | Singleton DB client (server-only, imports `server-only` package) |
| `lib/streak.ts` | Pure streak calculation functions (unit tested) |
| `lib/types.ts` | Shared TypeScript interfaces |
| `components/buildings/` | SVG building stage components |
| `drizzle.config.ts` | Drizzle Kit configuration |
| `habits.db` | Local SQLite database (git-ignored, created by `db:push`) |

---

## Verifying the Setup

After running setup, confirm each key area works:

### Database
```bash
npm run db:push
# Expected output: "Your schema has been applied"
ls *.db
# Expected: habits.db (or your custom DATABASE_URL path)
```

### Tests
```bash
npm run test:run
# Expected: all tests pass (initially no tests; add them as features are implemented)
```

### Linting
```bash
npm run lint
# Expected: no errors or warnings
```

### Dev server
```bash
npm run dev
# Expected: http://localhost:3000 shows the habit dashboard
# With no habits yet, the empty state should display with a prompt to add the first habit
```

---

## Adding the First Habit

1. Navigate to [http://localhost:3000](http://localhost:3000)
2. Click the chat input at the bottom of the screen
3. Type a habit description, e.g. `"Read for 20 minutes every morning"`
4. Press Enter or click the send button
5. Your habit card should appear on the dashboard with streak = 0 and a bare building

---

## Resetting the Database

To start fresh (wipe all habits and check-ins):

```bash
rm habits.db
npm run db:push
```

This recreates an empty database. All streak history will be lost.

---

## Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| `Cannot find module 'better-sqlite3'` | Native binding not built | Run `npm install` again, or `npm rebuild better-sqlite3` |
| `No such table: habits` | DB not initialised | Run `npm run db:push` |
| `Server-only module imported on client` | `lib/db/index.ts` imported in a Client Component | Remove the import; use Server Actions instead |
| `UNIQUE constraint failed: check_ins.habit_id, check_ins.checked_in_date` | Double check-in | Expected — `checkInHabit` returns `already_checked_in` error |
