# Implementation Plan: Habit Building Tracker

**Branch**: `001-habit-tracker` | **Date**: 2026-02-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-habit-tracker/spec.md`

## Summary

A Next.js 16 web application where users track daily habits through a chat-style text input.
Each habit is visualised as an SVG building that progresses through 5 stages as the streak
milestone is reached, and shows a distinct decay state when a streak is broken. User data is
persisted in a local SQLite database managed by Drizzle ORM. The application uses Server
Components for all data fetching, Server Actions for all mutations, and Client Components
only where browser interactivity is required — keeping the client JS bundle minimal.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 24.x
**Primary Dependencies**: Next.js 16, React 19, Tailwind CSS v4, Drizzle ORM, better-sqlite3
**Storage**: SQLite (local file `./habits.db`), managed via Drizzle ORM + drizzle-kit
**Testing**: Vitest 3+ + React Testing Library, jsdom (components), node (pure logic)
**Target Platform**: Web browser (modern), Node.js 24+ server (local)
**Project Type**: Web application (full-stack Next.js, single-user, offline-capable)
**Performance Goals**: Core Web Vitals "Good" (LCP < 2.5 s, INP < 200 ms, CLS < 0.1); streak update visible within 1 s
**Constraints**: Minimal JS bundle; no client-side data-fetching library; server-only SQLite access; max 20 habits
**Scale/Scope**: Single user per browser instance; 20 habits max; 1 primary view (dashboard)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Code Quality ✅

- TypeScript strict mode is enabled in `tsconfig.json` (Next.js default).
- ESLint with `eslint-config-next` (includes `@typescript-eslint` and `core-web-vitals` rules).
- `better-sqlite3` is guarded with the `server-only` package in `lib/db/index.ts` — a build
  error is triggered if it is accidentally imported in a Client Component.
- Components are decomposed by responsibility: `HabitCard`, `ChatInput`, `BuildingVisualization`,
  `EmptyState` each has exactly one role.
- No `any` types — Drizzle infers all database types from the schema via `$inferSelect`.

### II. Testing Standards ✅

- Vitest configured with 80% line and branch coverage threshold for the `lib/` directory.
- Acceptance scenarios from the spec are mapped 1:1 to test cases before implementation begins.
- `lib/streak.ts` (pure functions) is the primary unit test target — all streak logic must be
  tested before the Server Actions that call it are implemented.
- CI lint + test gate enforced before merge.

### III. User Experience Consistency ✅

- Tailwind CSS v4 with a defined color palette and spacing scale (configured in `tailwind.config`).
- Loading state: Next.js `loading.tsx` file at `app/` level provides a skeleton fallback.
- Error state: `app/error.tsx` catches rendering errors; Server Action errors return typed
  error codes surfaced as inline messages in the UI.
- Empty state: `EmptyState.tsx` shown when no habits exist, with a clear CTA to add the first habit.
- Responsive layout: CSS Grid for habit cards, tested at 320 px / 768 px / 1200 px+.
- Accessibility: `<button>`, `<form>`, `<main>`, `<article>` semantic elements; ARIA labels on
  icon-only buttons; keyboard navigation through habit cards.

### IV. Performance Requirements ✅

- `better-sqlite3` is a server-only native module — zero contribution to the client JS bundle.
- SVG building stages are inline React components — no network requests per stage, no `<Image>`
  component needed (Next.js `<Image>` does not optimise SVG content).
- Server Components handle all data fetching — no client-side data fetching library in the bundle.
- Server Actions handle all mutations — no REST API client library in the bundle.
- SQLite operations complete in < 5 ms locally, comfortably within the 200 ms p95 API budget.
- Bundle size risk: `better-sqlite3` and `drizzle-orm` are server-only; only Tailwind (utility
  classes are purged at build time) and Next.js/React ship to the client.

**Post-Phase 1 re-check**: No new violations introduced by the data model or contract design.
The soft-delete pattern for habits and the client-supplied `localDate` on check-in both comply
with the constitution's simplicity and UX consistency principles.

## Project Structure

### Documentation (this feature)

```text
specs/001-habit-tracker/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── server-actions.md  # Phase 1 output
├── checklists/
│   └── requirements.md    # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
app/
├── page.tsx                          # Dashboard (Server Component) — fetches HabitWithStreak[]
├── layout.tsx                        # Root layout (Tailwind globals, font)
├── loading.tsx                       # Dashboard loading skeleton
├── error.tsx                         # Error boundary (Client Component — required by Next.js)
├── globals.css                       # Tailwind v4 directives + CSS custom properties
└── _actions/
    └── habits.ts                     # 'use server': createHabit, checkInHabit, deleteHabit

components/
├── HabitCard.tsx                     # Single habit card: streak badge, check-in btn, delete (Client)
├── HabitDashboard.tsx                # Responsive grid of HabitCards (Server Component)
├── ChatInput.tsx                     # Chat-style text input + submit button (Client Component)
├── EmptyState.tsx                    # First-run / no-habits view (Server Component)
└── buildings/
    ├── BuildingVisualization.tsx     # Stage router: receives BuildingState, renders SVG (Server)
    ├── BuildingNew.tsx               # SVG: empty lot / not started
    ├── BuildingStage1.tsx            # SVG: streak 1–6 (foundation / scaffolding)
    ├── BuildingStage2.tsx            # SVG: streak 7–13 (walls visible)
    ├── BuildingStage3.tsx            # SVG: streak 14–29 (complete structure)
    ├── BuildingStage4.tsx            # SVG: streak 30–59 (decorated)
    ├── BuildingStage5.tsx            # SVG: streak 60+ (landmark)
    └── BuildingDecay.tsx             # SVG: broken streak (crumbling)

lib/
├── db/
│   ├── schema.ts                     # Drizzle table definitions + inferred types
│   ├── index.ts                      # Singleton DB client (imports 'server-only')
│   └── migrations/                   # drizzle-kit generated migration files
├── streak.ts                         # Pure streak calculation: calculateStreak, getBuildingState
└── types.ts                          # Shared TypeScript: BuildingState, HabitWithStreak, etc.

tests/
├── setup.ts                          # Vitest global setup (jest-dom matchers)
├── unit/
│   └── streak.test.ts                # Unit tests for all streak + building state logic
├── integration/
│   └── habits-actions.test.ts        # Server Action integration tests (in-memory SQLite)
└── components/
    └── HabitCard.test.tsx            # RTL component tests for check-in + delete interactions

drizzle.config.ts                     # Drizzle Kit config (schema path, SQLite dialect, DB URL)
vitest.config.ts                      # Vitest config (jsdom env, coverage thresholds for lib/)
habits.db                             # SQLite database file (git-ignored)
.env.local                            # DATABASE_URL override (git-ignored)
```

**Structure Decision**: Next.js App Router single-project layout. Server Actions are
co-located under `app/_actions/` rather than in `lib/` to keep the `'use server'`
boundary explicit and adjacent to the route that uses them. Business logic in `lib/` is
framework-agnostic and independently testable. Database access is strictly server-side
via the `server-only` guard.

## Complexity Tracking

> No constitution violations requiring justification.
