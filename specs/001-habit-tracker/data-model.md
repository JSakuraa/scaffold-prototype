# Data Model: Habit Building Tracker (001-habit-tracker)

**Phase**: 1 — Design
**Date**: 2026-02-23
**Branch**: `001-habit-tracker`

---

## Entities

### Habit

Represents a single habit the user wants to build. Created via chat input.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | integer | PK, auto-increment | Unique identifier |
| `name` | text | NOT NULL, max 200 chars | Habit description entered by the user |
| `created_at` | integer | NOT NULL | Unix timestamp of creation |
| `deleted_at` | integer \| null | nullable | Unix timestamp of soft deletion; NULL = active |
| `longest_streak` | integer | NOT NULL, default 0 | All-time longest consecutive day count |

**Validation rules**:
- `name` MUST NOT be empty or whitespace-only
- `name` MUST NOT exceed 200 characters
- `deleted_at` MUST only be set via the delete action; never set on creation

**Soft delete**: Habits are never hard-deleted from the database. Setting `deleted_at`
hides the habit from all queries. This preserves streak history for future analytics.

---

### CheckIn

Records a single day's completion event for a habit. The unique constraint prevents
double check-ins on the same calendar day.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | integer | PK, auto-increment | Unique identifier |
| `habit_id` | integer | NOT NULL, FK → habits.id | The habit this check-in belongs to |
| `checked_in_date` | text | NOT NULL | Calendar date as `"YYYY-MM-DD"` string |
| `created_at` | integer | NOT NULL | Unix timestamp of when check-in was recorded |

**Unique constraint**: `(habit_id, checked_in_date)` — one check-in per habit per day.

**Validation rules**:
- `checked_in_date` MUST be provided by the client in local timezone format `YYYY-MM-DD`
- A check-in for a date that already exists for this `habit_id` MUST be rejected
- Check-ins cannot be created for a deleted habit (`deleted_at IS NOT NULL`)

---

## Drizzle Schema (`lib/db/schema.ts`)

```typescript
import { integer, text, sqliteTable, unique } from 'drizzle-orm/sqlite-core'

export const habits = sqliteTable('habits', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
  longestStreak: integer('longest_streak').notNull().default(0),
})

export const checkIns = sqliteTable('check_ins', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  habitId: integer('habit_id')
    .notNull()
    .references(() => habits.id),
  checkedInDate: text('checked_in_date').notNull(), // "YYYY-MM-DD"
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
}, (table) => [
  unique('unique_habit_day').on(table.habitId, table.checkedInDate),
])

// Inferred types
export type Habit = typeof habits.$inferSelect
export type NewHabit = typeof habits.$inferInsert
export type CheckIn = typeof checkIns.$inferSelect
export type NewCheckIn = typeof checkIns.$inferInsert
```

---

## Derived / Computed Data

These values are NOT stored in the database. They are calculated at query time from
`check_ins` rows and returned as part of `HabitWithStreak`.

### StreakResult

Returned by `calculateStreak(checkInDates: string[], todayDate: string)`:

| Field | Type | Description |
|-------|------|-------------|
| `current` | number | Consecutive days ending today or yesterday |
| `isBroken` | boolean | True if last check-in was ≥ 2 days ago |
| `hasEverCheckedIn` | boolean | True if any check-in exists for this habit |

### BuildingState

Derived from `StreakResult`:

| Condition | State |
|-----------|-------|
| `!hasEverCheckedIn` | `'new'` |
| `isBroken` (current = 0, has prior check-ins) | `'decay'` |
| `current` 1–6 | `'stage-1'` |
| `current` 7–13 | `'stage-2'` |
| `current` 14–29 | `'stage-3'` |
| `current` 30–59 | `'stage-4'` |
| `current` ≥ 60 | `'stage-5'` |

### HabitWithStreak (composite read model)

The full shape returned by `getDashboardData()` for each active habit:

```typescript
interface HabitWithStreak {
  id: number
  name: string
  createdAt: Date
  currentStreak: number
  longestStreak: number
  lastCheckedInDate: string | null    // "YYYY-MM-DD" or null
  isCheckedInToday: boolean
  buildingState: BuildingState        // 'new' | 'decay' | 'stage-1' ... 'stage-5'
}

type BuildingState =
  | 'new'
  | 'decay'
  | 'stage-1'
  | 'stage-2'
  | 'stage-3'
  | 'stage-4'
  | 'stage-5'
```

---

## State Transitions

### Habit Lifecycle

```
[Created] ──check-in──→ [Active, streak growing]
    ↓ (miss 2+ days)
[Broken, streak = 0, decay visual]
    ↓ (check-in again)
[Active, streak = 1, stage-1 visual]
    ↓ (deleted)
[Soft-deleted, hidden from dashboard]
```

### Streak State Machine

```
habit created (no check-ins)
  → state: 'new', current=0, isBroken=false

first check-in today
  → state: 'stage-1', current=1, isBroken=false

consecutive check-ins
  → state: stage determined by current count

miss 1 day (last check-in was yesterday, not today)
  → state unchanged (streak still valid, not yet broken)

miss 2+ days (last check-in ≥ 2 days ago)
  → state: 'decay', current=0, isBroken=true

check-in again after break
  → state: 'stage-1', current=1, isBroken=false
```

---

## Indexes (Drizzle will create automatically)

- Primary key on `habits.id`
- Primary key on `check_ins.id`
- Unique index on `(check_ins.habit_id, check_ins.checked_in_date)`
- Implicit FK index behaviour in SQLite (no explicit index needed for MVP)

---

## Data Volume Estimates

| Table | Rows (MVP) | Notes |
|-------|-----------|-------|
| `habits` | ≤ 20 | Hard cap per spec |
| `check_ins` | ≤ 7,300 | 20 habits × 365 days |

SQLite handles millions of rows efficiently. No query optimisation beyond the unique
index is required at this scale.
