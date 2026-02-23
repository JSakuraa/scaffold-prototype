# Server Actions Contract: Habit Building Tracker

**Phase**: 1 — Design
**Date**: 2026-02-23
**Location**: `app/_actions/habits.ts`

All actions use the `'use server'` directive. They return typed result objects and NEVER
throw to the client. `revalidatePath('/')` is called after every successful mutation to
trigger a dashboard re-render.

---

## Action: `createHabit`

Creates a new active habit from the chat input text.

**Signature**:
```typescript
createHabit(name: string): Promise<CreateHabitResult>
```

**Input**:
| Parameter | Type | Validation |
|-----------|------|-----------|
| `name` | `string` | Non-empty, trimmed, max 200 characters |

**Return type**:
```typescript
type CreateHabitResult =
  | { success: true;  habit: { id: number; name: string; createdAt: Date } }
  | { success: false; error: 'name_empty' | 'name_too_long' | 'server_error' }
```

**Side effects**:
- Inserts a row into `habits` with `created_at = now()`, `deleted_at = null`, `longest_streak = 0`
- Calls `revalidatePath('/')`

**Error cases**:
| Error code | Condition |
|------------|-----------|
| `'name_empty'` | Trimmed name is empty or whitespace-only |
| `'name_too_long'` | Name exceeds 200 characters after trim |
| `'server_error'` | Unexpected database or runtime error |

---

## Action: `checkInHabit`

Records a daily check-in for a habit, updates `longest_streak` if applicable.

**Signature**:
```typescript
checkInHabit(habitId: number, localDate: string): Promise<CheckInResult>
```

**Input**:
| Parameter | Type | Validation |
|-----------|------|-----------|
| `habitId` | `number` | Must reference an active (non-deleted) habit |
| `localDate` | `string` | Must match `YYYY-MM-DD` format; provided by client using its local date |

**Return type**:
```typescript
type CheckInResult =
  | {
      success: true
      newStreak: number
      longestStreak: number
      buildingState: BuildingState
    }
  | {
      success: false
      error: 'already_checked_in' | 'habit_not_found' | 'invalid_date' | 'server_error'
    }
```

**Side effects**:
- Inserts a row into `check_ins` with `habit_id`, `checked_in_date`, `created_at = now()`
- Recalculates current streak from all check-ins
- If new streak > `habits.longest_streak`, updates `habits.longest_streak`
- Calls `revalidatePath('/')`

**Error cases**:
| Error code | Condition |
|------------|-----------|
| `'already_checked_in'` | A check-in for `(habitId, localDate)` already exists (unique constraint violation) |
| `'habit_not_found'` | No active habit with `habitId` exists |
| `'invalid_date'` | `localDate` does not match `YYYY-MM-DD` format |
| `'server_error'` | Unexpected database or runtime error |

---

## Action: `deleteHabit`

Soft-deletes a habit by setting its `deleted_at` timestamp. The habit and its check-ins
are retained in the database but hidden from all queries.

**Signature**:
```typescript
deleteHabit(habitId: number): Promise<DeleteHabitResult>
```

**Input**:
| Parameter | Type | Validation |
|-----------|------|-----------|
| `habitId` | `number` | Must reference an active habit |

**Return type**:
```typescript
type DeleteHabitResult =
  | { success: true }
  | { success: false; error: 'habit_not_found' | 'server_error' }
```

**Side effects**:
- Sets `habits.deleted_at = now()` for the matching row
- Calls `revalidatePath('/')`
- Does NOT delete `check_ins` rows (preserved for future analytics)

**Error cases**:
| Error code | Condition |
|------------|-----------|
| `'habit_not_found'` | No active habit with `habitId` exists |
| `'server_error'` | Unexpected database or runtime error |

---

## Data Query: `getDashboardData`

Not a Server Action — called directly in the Server Component `app/page.tsx`.

**Signature**:
```typescript
getDashboardData(todayDate: string): Promise<HabitWithStreak[]>
```

> **Note**: `todayDate` (`"YYYY-MM-DD"`) is derived server-side from the request. For
> correct timezone handling, the client can pass today's local date via a search param or
> cookie in a future iteration. For MVP, the server uses UTC date.

**Returns**: Array of `HabitWithStreak` sorted by `created_at` ascending (oldest first).
Returns an empty array if no active habits exist.

**Query logic**:
1. Select all habits where `deleted_at IS NULL`
2. For each habit, fetch all `check_ins.checked_in_date` values, sorted descending
3. Calculate `StreakResult` via `calculateStreak(dates, todayDate)`
4. Derive `buildingState` from `StreakResult`
5. Map to `HabitWithStreak` shape

---

## TypeScript Types (`lib/types.ts`)

```typescript
export type BuildingState =
  | 'new'
  | 'decay'
  | 'stage-1'
  | 'stage-2'
  | 'stage-3'
  | 'stage-4'
  | 'stage-5'

export interface StreakResult {
  current: number
  isBroken: boolean
  hasEverCheckedIn: boolean
}

export interface HabitWithStreak {
  id: number
  name: string
  createdAt: Date
  currentStreak: number
  longestStreak: number
  lastCheckedInDate: string | null  // "YYYY-MM-DD"
  isCheckedInToday: boolean
  buildingState: BuildingState
}

export type CreateHabitResult =
  | { success: true;  habit: { id: number; name: string; createdAt: Date } }
  | { success: false; error: 'name_empty' | 'name_too_long' | 'server_error' }

export type CheckInResult =
  | { success: true; newStreak: number; longestStreak: number; buildingState: BuildingState }
  | { success: false; error: 'already_checked_in' | 'habit_not_found' | 'invalid_date' | 'server_error' }

export type DeleteHabitResult =
  | { success: true }
  | { success: false; error: 'habit_not_found' | 'server_error' }
```
