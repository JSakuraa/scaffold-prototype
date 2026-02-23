# Research: Habit Building Tracker (001-habit-tracker)

**Phase**: 0 — Outline & Research
**Date**: 2026-02-23
**Branch**: `001-habit-tracker`

---

## Decision 1: SQLite Driver

**Decision**: `better-sqlite3` (v9+)

**Rationale**: Synchronous API pairs naturally with Next.js server-side rendering and Server
Actions where async overhead adds no value. It is the officially recommended driver in Drizzle
ORM's SQLite documentation, has strong TypeScript support via `@types/better-sqlite3`, and is
performant for single-user local access patterns. Native bindings are pre-compiled for Node.js
24 via the `node-pre-gyp` install step.

**Alternatives considered**:
- `@libsql/client` — designed for Turso (remote/embedded replica), adds complexity for a
  local-only MVP.
- `sqlite3` — async callback-based API, older ergonomics, worse TypeScript integration.
- `bun:sqlite` — tied to Bun runtime; project uses Node.js 24 / npm.

**Server-only guard**: The `server-only` package (0.0.1) MUST be imported at the top of
`lib/db/index.ts` to cause a build error if the module is accidentally imported into a Client
Component. This prevents `better-sqlite3`'s native bindings from reaching the browser bundle.

---

## Decision 2: Drizzle ORM Migration Strategy

**Decision**: `drizzle-kit push` for local development; `drizzle-kit generate` + `drizzle-kit
migrate` for any CI/staging environment.

**Rationale**: `push` applies schema changes directly to the local SQLite file without
generating migration files, which is ideal for fast iteration on a single-developer MVP. When
deploying or running in CI (e.g., for integration tests), generated migration files provide a
deterministic, auditable history.

**Drizzle config** (`drizzle.config.ts` at repo root):
```typescript
import type { Config } from 'drizzle-kit'
export default {
  schema: './lib/db/schema.ts',
  out: './lib/db/migrations',
  dialect: 'sqlite',
  dbCredentials: { url: process.env.DATABASE_URL ?? './habits.db' },
} satisfies Config
```

**npm scripts to add**:
- `"db:push"`: `"drizzle-kit push"` — apply schema directly (dev)
- `"db:generate"`: `"drizzle-kit generate"` — generate migration files
- `"db:migrate"`: `"drizzle-kit migrate"` — run pending migrations
- `"db:studio"`: `"drizzle-kit studio"` — visual DB explorer

---

## Decision 3: Server / Client Component Split

**Decision**: Server Components own all data fetching; Server Actions own all mutations;
Client Components are used only where browser interactivity is required.

**Rationale**: Maximises the server-rendered HTML payload (better LCP), keeps the client JS
bundle small (no data-fetching library required), and aligns with Next.js App Router design
principles. Drizzle/SQLite code never enters the browser bundle.

**Split rules**:
| Component | Type | Reason |
|-----------|------|--------|
| `app/page.tsx` (Dashboard) | Server | Fetches all habits + computed streaks at request time |
| `HabitDashboard.tsx` | Server | Receives data from page, renders grid |
| `HabitCard.tsx` | **Client** | Check-in button, delete confirmation, optimistic UI |
| `ChatInput.tsx` | **Client** | Controlled text input + form submission |
| `EmptyState.tsx` | Server | Static markup only |
| `BuildingVisualization.tsx` | Server | Purely presentational, receives stage prop |
| `Building*.tsx` SVG components | Server | Static SVG markup |
| `app/error.tsx` | **Client** | Required by Next.js (error boundary must be Client) |

**Data flow**:
```
Server (DB query) → HabitWithStreak[] → HabitDashboard → HabitCard (Client)
                                                       → BuildingVisualization (Server)
Server Action ← HabitCard (Client) → revalidatePath triggers re-render
```

**Server Action file** (`app/_actions/habits.ts`):
- Must include `'use server'` directive at top of file.
- Actions return typed result objects (never throw to the client).
- `revalidatePath('/')` called after successful mutations to trigger dashboard re-render.

---

## Decision 4: SVG Building Visualizations

**Decision**: Inline React SVG components in `components/buildings/` (one file per stage).

**Rationale**: Inline SVG components allow Tailwind CSS class application for transitions
and theming, enable easy stage-switching via conditional rendering, avoid HTTP round-trips
for each stage image, and are trivially SSR-safe. Static SVG files in `public/` would
require `<img>` tags which don't support CSS transitions or Tailwind color tokens.

**Component list** (7 total):
- `BuildingNew.tsx` — empty lot (no check-ins yet)
- `BuildingStage1.tsx` — foundation/scaffolding (streak 1–6)
- `BuildingStage2.tsx` — walls visible (streak 7–13)
- `BuildingStage3.tsx` — complete structure (streak 14–29)
- `BuildingStage4.tsx` — decorated/detailed (streak 30–59)
- `BuildingStage5.tsx` — landmark (streak 60+)
- `BuildingDecay.tsx` — crumbling/deteriorated (broken streak)

**Router component** `BuildingVisualization.tsx` — receives `BuildingState` prop and
renders the correct sub-component. Can be a Server Component since no interactivity needed.

**Building state clarification** (refines spec FR-011):
- "New" state: habit has zero total check-ins (never been checked in)
- "Stage 1–5": determined by current streak count (not total check-ins)
- "Decay" state: habit has ≥1 prior check-in AND current streak = 0 (streak was broken)

This ensures "Stage 1" always means an active building under construction (streak ≥ 1),
not a "just created" habit with no activity.

---

## Decision 5: State Management

**Decision**: No dedicated client-side state management library (no Redux/Zustand/Jotai).

**Rationale**: User requirement: minimal libraries. Next.js App Router's Server Action +
`revalidatePath` pattern provides automatic UI refresh after mutations. The only client state
needed is controlled input values (local `useState` in ChatInput) and optimistic check-in
state (local `useState` in HabitCard). This keeps the bundle small and the codebase simple.

**Optimistic updates**: `HabitCard` will use `useOptimistic` (React 19 built-in) to
immediately reflect a check-in in the UI while the Server Action completes. No library needed.

---

## Decision 6: Testing Setup

**Decision**: Vitest 3+ + React Testing Library (RTL) + `@testing-library/jest-dom`.

**Rationale**: Vitest is the modern standard for Vite/Next.js projects — faster than Jest,
native ESM support, TypeScript-first. RTL encourages accessible, user-behavior-focused tests.
`jsdom` environment for component tests; `node` environment for pure logic unit tests.

**Coverage**: 80% line coverage threshold enforced for `lib/` directory (streak logic,
type definitions). Component tests focus on rendering and interaction, not implementation.

**Vitest config** (`vitest.config.ts`):
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['lib/**'],
      thresholds: { lines: 80, branches: 80 },
    },
  },
})
```

**New dev dependencies**: `vitest`, `@vitejs/plugin-react`, `@testing-library/react`,
`@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`.

---

## Decision 7: Streak Calculation

**Decision**: Pure synchronous function in `lib/streak.ts`, calculated server-side on every
request, using calendar-day comparison in local timezone.

**Timezone handling**: The client sends its local date string (`"YYYY-MM-DD"`) as part of the
check-in Server Action payload. The server stores this string verbatim in `checked_in_date`.
Streak calculation uses only stored date strings (no conversion needed). This avoids server
timezone assumptions.

**Streak algorithm**:
1. Fetch all `checked_in_date` strings for the habit, sorted descending.
2. If empty: return `{ current: 0, isBroken: false, hasEverCheckedIn: false }`.
3. Most recent check-in = `checkIns[0]`.
4. Calculate day difference between today's local date and most recent check-in:
   - diff = 0 (checked in today): streak = consecutive count from today backwards.
   - diff = 1 (checked in yesterday): streak = consecutive count from yesterday backwards.
   - diff ≥ 2 (missed day): return `{ current: 0, isBroken: true, hasEverCheckedIn: true }`.
5. Count backwards through sorted check-ins; stop at first gap > 1 day.

**Longest streak**: Calculated separately using the full check-in history (sliding window
over all check-ins). Stored in `habits.longest_streak` and updated on each check-in if new
max is reached.

---

## Decision 8: New Dependencies Required

| Package | Type | Purpose |
|---------|------|---------|
| `better-sqlite3` | dependency | SQLite driver |
| `@types/better-sqlite3` | devDependency | TypeScript types |
| `drizzle-orm` | dependency | ORM + query builder |
| `drizzle-kit` | devDependency | Schema push / migration CLI |
| `server-only` | dependency | Build-time guard for server modules |
| `vitest` | devDependency | Test runner |
| `@vitejs/plugin-react` | devDependency | JSX transform for Vitest |
| `@testing-library/react` | devDependency | Component testing |
| `@testing-library/jest-dom` | devDependency | DOM matchers |
| `@testing-library/user-event` | devDependency | User interaction simulation |
| `jsdom` | devDependency | Browser environment for Vitest |

**No additional runtime dependencies required.** All other needs are met by Next.js 16,
React 19, and Tailwind CSS v4 (already in `package.json`).
