---

description: "Task list for Habit Building Tracker implementation"
---

# Tasks: Habit Building Tracker

**Input**: Design documents from `specs/001-habit-tracker/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/server-actions.md ✅

**Tests**: Unit tests for `lib/streak.ts` are included in Phase 2 (constitution gate: 80%
coverage on business logic). Component and integration tests are in the Polish phase.

**Organization**: Tasks are grouped by user story to enable independent implementation and
testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in all descriptions

## Path Conventions

- Next.js App Router at repository root: `app/`, `components/`, `lib/`, `tests/`
- Server Actions in `app/_actions/`
- SVG building components in `components/buildings/`
- Drizzle schema + DB client in `lib/db/`
- Pure business logic in `lib/`

---

## Phase 1: Setup

**Purpose**: Install dependencies, configure tools, establish design system foundation.

- [x] T001 Install new runtime and dev dependencies: `npm install better-sqlite3 drizzle-orm server-only && npm install --save-dev @types/better-sqlite3 drizzle-kit vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`
- [x] T002 Update `package.json` scripts section — add: `"db:push": "drizzle-kit push"`, `"db:generate": "drizzle-kit generate"`, `"db:migrate": "drizzle-kit migrate"`, `"db:studio": "drizzle-kit studio"`, `"test": "vitest"`, `"test:run": "vitest run"`, `"test:coverage": "vitest run --coverage"`
- [x] T003 [P] Create `drizzle.config.ts` at repo root — set schema to `./lib/db/schema.ts`, out to `./lib/db/migrations`, dialect `sqlite`, dbCredentials url defaulting to `process.env.DATABASE_URL ?? './habits.db'`
- [x] T004 [P] Create `vitest.config.ts` at repo root — configure jsdom environment, setup file `./tests/setup.ts`, v8 coverage provider, include `lib/**`, thresholds lines and branches both 80
- [x] T005 [P] Create `tests/setup.ts` — import `@testing-library/jest-dom` to register DOM matchers for all test files
- [x] T006 Update `.gitignore` — append `habits.db`, `.env.local`, `coverage/` if not already present
- [x] T007 [P] Update `app/globals.css` — replace boilerplate with Tailwind v4 `@import "tailwindcss"` directive and `:root` CSS custom properties defining color palette (primary, background, surface, text, danger, streak-active, streak-broken) and a base spacing scale; keep dark mode variables in `@media (prefers-color-scheme: dark)`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure — types, database schema, DB client, and streak logic — that
ALL user stories depend on. No user story implementation can begin until this phase is complete.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T008 Create `lib/types.ts` — export `BuildingState` union type (`'new' | 'decay' | 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4' | 'stage-5'`), `StreakResult` interface, `HabitWithStreak` interface, and `CreateHabitResult`, `CheckInResult`, `DeleteHabitResult` discriminated union types (copy signatures verbatim from `contracts/server-actions.md`)
- [x] T009 [P] Create `lib/db/schema.ts` — define `habits` table (id, name, created_at, deleted_at, longest_streak) and `check_ins` table (id, habit_id FK, checked_in_date TEXT "YYYY-MM-DD", created_at) with unique constraint on `(habit_id, checked_in_date)`; export Drizzle inferred types `Habit`, `NewHabit`, `CheckIn`, `NewCheckIn`
- [x] T010 Create `lib/db/index.ts` — import `'server-only'` as first line, create a module-level `Database` singleton from `better-sqlite3` using `process.env.DATABASE_URL ?? './habits.db'`, export `db` as a Drizzle instance with the schema; ensure `DATABASE_URL` is read at module evaluation time (not per-request)
- [x] T011 Run `npm run db:push` to create `habits.db` with the schema from T009 — confirm output "Your schema has been applied" and that `habits.db` exists at repo root
- [x] T012 Create `lib/streak.ts` — implement two exported pure functions: `calculateStreak(checkInDates: string[], todayDate: string): StreakResult` (sort dates descending, check gap from today, count consecutive days) and `getBuildingState(streak: StreakResult): BuildingState` (map streak count + isBroken/hasEverCheckedIn to the 7-state BuildingState enum); no imports from DB or Next.js
- [x] T013 Create `tests/unit/streak.test.ts` — write unit tests covering: empty check-ins → `{current:0, isBroken:false, hasEverCheckedIn:false}`, first check-in today → `{current:1}`, consecutive days → correct count, gap of 1 day (yesterday) → streak still active, gap of 2+ days → `{current:0, isBroken:true}`, streak at milestones (6, 7, 13, 14, 29, 30, 59, 60) → correct BuildingState, decay state, new state; tests MUST be written before next task
- [x] T014 Run `npm run test:run` — confirm all T013 tests pass with zero failures before proceeding to user story phases

**Checkpoint**: Foundation ready — DB initialized, streak logic tested and verified — user story implementation can now begin in parallel.

---

## Phase 3: User Story 1 - Create a Habit via Chat Input (Priority: P1) 🎯 MVP

**Goal**: User can type a habit description into the chat input, submit it, and immediately
see the new habit card on the dashboard. Empty state is shown before any habits exist.

**Independent Test**: Open app, see empty state CTA, type "Read for 20 minutes" in chat input,
press Enter, confirm habit card appears with name, streak=0, and empty-lot building visual.

### Implementation for User Story 1

- [x] T015 [P] [US1] Create `lib/queries.ts` — implement and export `getDashboardData(todayDate: string): Promise<HabitWithStreak[]>` using Drizzle: select all active habits (where `deleted_at IS NULL`), for each habit fetch all `checked_in_date` values from `check_ins` sorted descending, call `calculateStreak` and `getBuildingState` from `lib/streak.ts`, map to `HabitWithStreak` shape, return sorted by `created_at` ascending
- [x] T016 [P] [US1] Create `components/buildings/BuildingNew.tsx` — export a React Server Component that renders an SVG depicting an empty lot (flat ground, boundary markers or foundation outline) sized 120×160 px viewBox; accept optional `className` prop for Tailwind overrides
- [x] T017 [P] [US1] Create `components/EmptyState.tsx` — Server Component: centered layout with descriptive heading ("Start building your first habit"), subtext explaining the chat input below, and a visual cue (arrow or highlight) pointing to the chat area; no interactive elements
- [x] T018 [US1] Create `app/_actions/habits.ts` — add `'use server'` directive; implement `createHabit(name: string)` (trim, validate empty → `name_empty`, validate length → `name_too_long`, insert into habits, call `revalidatePath('/')`); implement `deleteHabit(habitId: number)` (soft-delete: set `deleted_at = new Date()`, call `revalidatePath('/')`); add stub `checkInHabit` returning `{success:false, error:'server_error'}` (implemented in US2)
- [x] T019 [US1] Create `components/HabitCard.tsx` as a Client Component — receive `HabitWithStreak` as a prop; render: habit name as heading, current streak count badge ("🔥 N days"), longest streak sub-label ("Best: N"), a "Check in today" button (disabled with tooltip, wired in US2), delete button that calls `deleteHabit` after `window.confirm` confirmation; use Tailwind CSS for styling; no BuildingVisualization yet (added in US3)
- [x] T020 [US1] Create `components/HabitDashboard.tsx` as a Server Component — receive `habits: HabitWithStreak[]`; render a CSS Grid layout (1 col on mobile 320px, 2 cols at 768px, 3 cols at 1200px) of `HabitCard` components; no data fetching (data passed as props)
- [x] T021 [US1] Create `components/ChatInput.tsx` as a Client Component — render a fixed-bottom form with a text input (placeholder: "What habit will you build? AI suggestions coming soon…") and a send button; on submit call `createHabit(value)` via the Server Action, handle `name_empty` and `name_too_long` error codes with inline error messages, clear input on success; use `useTransition` to disable the button while the action is in-flight
- [x] T022 [US1] Rewrite `app/page.tsx` as a Server Component — import `getDashboardData` from `lib/queries.ts`; derive `todayDate` as UTC date string `new Date().toISOString().split('T')[0]`; render a full-height flex layout: main scrollable area showing `HabitDashboard` (or `EmptyState` if empty), `ChatInput` pinned at the bottom
- [x] T023 [US1] Create `app/loading.tsx` — render a grid of 3 skeleton habit card placeholders (animated pulse using Tailwind `animate-pulse`) matching the HabitDashboard grid layout; no dynamic content
- [x] T024 [US1] Create `app/error.tsx` as a Client Component — accept `error` and `reset` props (Next.js convention); render a centered error message with the error text and a "Try again" button that calls `reset()`

**Checkpoint**: At this point, User Story 1 is fully functional — create habits, see dashboard, delete habits, persist on refresh, empty state on first load.

---

## Phase 4: User Story 2 - Daily Check-in and Streak Tracking (Priority: P2)

**Goal**: User marks a habit complete for the day; streak increments immediately; missed days
reset streak to 0; longest-ever streak is tracked; double check-in is prevented.

**Independent Test**: Create a habit (US1), check in → streak shows 1. Refresh → still 1.
Check in again same day → button disabled with "Already checked in today". Fast-forward date
by 2 days → streak shows 0 (broken). Check in → streak restarts at 1.

### Implementation for User Story 2

- [x] T025 [P] [US2] Implement `checkInHabit(habitId: number, localDate: string)` in `app/_actions/habits.ts` — replace the stub: validate `localDate` format (regex `YYYY-MM-DD`), verify habit exists and is active, insert into `check_ins` catching unique constraint violation → return `already_checked_in`, re-fetch all check-in dates, call `calculateStreak(dates, localDate)` to get new streak, if `newStreak > habit.longest_streak` update `habits.longest_streak`, call `revalidatePath('/')`, return full `CheckInResult`
- [x] T026 [US2] Update `components/HabitCard.tsx` — wire "Check in today" button: call `checkInHabit(habit.id, todayLocalDate)` where `todayLocalDate` is derived with `new Date().toLocaleDateString('sv')` (ISO format in local timezone); wrap in `useTransition` for loading state; add `useOptimistic` to immediately show incremented streak count before the Server Action completes; if `isCheckedInToday === true` render button as disabled with aria-label "Already checked in today"; show inline error message if `already_checked_in` is returned

**Checkpoint**: At this point, Users Story 1 AND 2 work independently — create habits, check in daily, watch streaks grow, see breaks detected automatically.

---

## Phase 5: User Story 3 - Building Visualization (Priority: P3)

**Goal**: Each habit card shows an SVG building that advances through 5 stages as the streak
grows, and shows a distinct decay state when the streak is broken.

**Independent Test**: Set streak to 7 → Stage 2 (walls); set to 14 → Stage 3 (complete); set
to 30 → Stage 4 (decorated); set to 60 → Stage 5 (landmark); break streak → decay SVG shown.

### Implementation for User Story 3

- [x] T027 [P] [US3] Create `components/buildings/BuildingStage1.tsx` — SVG (120×160 viewBox) depicting a building at foundation and scaffolding stage: ground slab, vertical poles, horizontal cross-members; use `currentColor` for fill so Tailwind text-color classes work; export as Server Component with optional `className` prop
- [x] T028 [P] [US3] Create `components/buildings/BuildingStage2.tsx` — SVG depicting walls taking shape: full ground floor outline, partial second floor, window openings as rectangles; same props and color convention as T027
- [x] T029 [P] [US3] Create `components/buildings/BuildingStage3.tsx` — SVG depicting a complete multi-storey structure: solid walls, roof outline, window grid, door; same props and color convention
- [x] T030 [P] [US3] Create `components/buildings/BuildingStage4.tsx` — SVG depicting a decorated building: awnings, signage rectangles, detailed windows, facade decoration; same props and color convention
- [x] T031 [P] [US3] Create `components/buildings/BuildingStage5.tsx` — SVG depicting a landmark building: spire or dome, ornate top, full multi-storey silhouette; same props and color convention
- [x] T032 [P] [US3] Create `components/buildings/BuildingDecay.tsx` — SVG depicting the Stage 3 or 4 building silhouette with decay: broken/missing roof section, cracked walls (jagged line overlays), fallen rubble at the base; use a different color variable (e.g., Tailwind `text-stone-400`) to communicate deterioration visually
- [x] T033 [US3] Create `components/buildings/BuildingVisualization.tsx` as a Server Component — receive `buildingState: BuildingState` and optional `className` prop; render a `switch` (or if-chain) that maps each state to the correct SVG component: `'new'` → `BuildingNew`, `'stage-1'` → `BuildingStage1`, … `'stage-5'` → `BuildingStage5`, `'decay'` → `BuildingDecay`; wrap each SVG in a `<div>` with a visually hidden `<span>` providing an accessible label (e.g., "Building: Stage 2 of 5, streak 7–13 days")
- [x] T034 [US3] Update `components/HabitCard.tsx` — import `BuildingVisualization`; add it to the card layout above the habit name, passing `habit.buildingState` as the `buildingState` prop; adjust Tailwind layout to accommodate the SVG height within the card without breaking the responsive grid

**Checkpoint**: All three user stories now work end-to-end — create habits, check in, watch the building grow stage by stage, see decay on a broken streak.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Tests, accessibility audit, lint, build verification, coverage gate.

- [x] T035 [P] Create `tests/components/HabitCard.test.tsx` — RTL tests: (1) renders habit name and streak count, (2) "Check in today" button calls `checkInHabit` when clicked, (3) button is disabled when `isCheckedInToday=true`, (4) delete button triggers `window.confirm` then calls `deleteHabit` when confirmed, (5) delete button does NOT call `deleteHabit` when confirm is cancelled
- [x] T036 [P] Create `tests/integration/habits-actions.test.ts` — use an in-memory SQLite DB (`:memory:`) to test Server Actions: (1) `createHabit` inserts habit and returns success, (2) `createHabit` rejects empty name with `name_empty`, (3) `createHabit` rejects over-200-char name with `name_too_long`, (4) `checkInHabit` inserts check-in and returns updated streak, (5) `checkInHabit` returns `already_checked_in` on duplicate date, (6) `deleteHabit` sets `deleted_at` and hides from queries
- [x] T037 [P] Verify responsive layout — open app at 320px, 768px, and 1200px+ viewport widths; confirm habit cards display in 1, 2, and 3 columns respectively; confirm ChatInput remains accessible at all widths; fix any Tailwind breakpoint issues in `components/HabitDashboard.tsx` or `app/page.tsx`
- [x] T038 [P] Audit WCAG 2.1 AA accessibility — confirm: all `<button>` elements have visible labels or `aria-label`, habit cards have `role="article"` or equivalent landmark, keyboard Tab order flows logically (ChatInput → habit cards → check-in buttons → delete buttons), no color-only communication (streak badge has text, not just color), SVG buildings have visually hidden descriptive labels added in T033
- [x] T039 Run `npm run lint` — resolve any ESLint errors or warnings across all new and modified files; no `any` types, no unused imports, no missing `key` props
- [x] T040 Run `npm run build` — verify production build succeeds with zero TypeScript errors and zero Next.js build warnings; confirm `better-sqlite3` does not appear in client bundle (check `.next/static/chunks/`)
- [x] T041 Run `npm run test:coverage` — confirm `lib/streak.ts` achieves ≥80% line coverage and ≥80% branch coverage; add missing test cases to `tests/unit/streak.test.ts` if threshold is not met

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — begin immediately
- **Foundational (Phase 2)**: Requires Phase 1 complete (npm install must finish before Drizzle config runs)
- **User Stories (Phase 3–5)**: All require Phase 2 complete (DB + streak lib must exist)
  - US1, US2, US3 proceed in priority order (P1 → P2 → P3) since each builds on the previous
  - Within each phase, tasks marked [P] can run in parallel
- **Polish (Phase 6)**: Requires all user stories complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependency on other stories
- **US2 (P2)**: Depends on US1 (requires HabitCard to wire check-in button)
- **US3 (P3)**: Depends on US1 (HabitCard must exist to receive BuildingVisualization)

### Within Each Phase — Sequential Order

- T009 (schema.ts) must precede T010 (db/index.ts)
- T010 must precede T011 (db:push)
- T011 must precede T012 (streak.ts can import from types, not DB)
- T013 must precede T014 (tests written before verification run)
- T018 (actions file created) must precede T025 (checkInHabit fills the stub)
- T019 (HabitCard created) must precede T026 (HabitCard updated for check-in)
- T019 must precede T034 (HabitCard updated for BuildingVisualization)
- T033 (BuildingVisualization router) must precede T034 (HabitCard imports it)

---

## Parallel Example: Phase 3 (US1)

```text
# These can all launch simultaneously once Phase 2 is done:
Task: T015 — Create lib/queries.ts with getDashboardData
Task: T016 — Create components/buildings/BuildingNew.tsx
Task: T017 — Create components/EmptyState.tsx

# Then sequentially (file creation order):
T018 → T019 → T020 → T021 → T022 → T023 → T024
```

## Parallel Example: Phase 5 (US3 Buildings)

```text
# All 6 SVG components are fully independent — launch together:
Task: T027 — BuildingStage1.tsx
Task: T028 — BuildingStage2.tsx
Task: T029 — BuildingStage3.tsx
Task: T030 — BuildingStage4.tsx
Task: T031 — BuildingStage5.tsx
Task: T032 — BuildingDecay.tsx

# Then sequentially:
T033 (BuildingVisualization router) → T034 (HabitCard update)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: User Story 1 — habit creation, dashboard, empty state
4. **STOP and VALIDATE**: Create 3 habits, refresh page, confirm data persists
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → infrastructure ready
2. Add US1 (T015–T024) → habit creation works, deployable MVP
3. Add US2 (T025–T026) → daily habit loop works
4. Add US3 (T027–T034) → building visualization complete
5. Polish (T035–T041) → test coverage, accessibility, lint, build

### Parallel Team Strategy

With multiple developers available after Phase 2 completes:
- Developer A: US1 implementation (T015–T024)
- Developer B: Write SVG mockups / design exploration for Stage 1–5 and Decay
- Developer B joins US2 (T025–T026) once US1 is complete, or proceeds to US3 SVGs

---

## Notes

- `[P]` tasks modify different files — safe to run concurrently
- `[Story]` label maps each task to a user story for delivery traceability
- Each user story phase ends with a Checkpoint — validate independently before proceeding
- `lib/streak.ts` tests (T013) MUST be written and passing before Server Actions in T025 are implemented (constitution gate)
- SVG components (T027–T032) can be rough geometric shapes for MVP — visual refinement is a post-MVP task
- `better-sqlite3` native bindings require a C++ build toolchain; if `npm install` fails, run `npm rebuild better-sqlite3`
- Avoid same-file parallel work within a user story phase — coordinate on `HabitCard.tsx` updates between US1, US2, and US3
