import 'server-only'
import { eq, isNull, asc } from 'drizzle-orm'
import { db } from './db/index'
import { habits, checkIns } from './db/schema'
import { calculateStreak, getBuildingState } from './streak'
import type { HabitWithStreak } from './types'

/**
 * Fetch all active habits with computed streak and building state.
 * Better-sqlite3 is synchronous; wrapped in async for Next.js Server Component compatibility.
 *
 * @param todayDate - Today's local date as "YYYY-MM-DD"
 */
export async function getDashboardData(todayDate: string): Promise<HabitWithStreak[]> {
  const activeHabits = db
    .select()
    .from(habits)
    .where(isNull(habits.deletedAt))
    .orderBy(asc(habits.createdAt))
    .all()

  return activeHabits.map((habit) => {
    const dates = db
      .select({ checkedInDate: checkIns.checkedInDate })
      .from(checkIns)
      .where(eq(checkIns.habitId, habit.id))
      .all()
      .map((r) => r.checkedInDate)

    const streak = calculateStreak(dates, todayDate)
    const buildingState = getBuildingState(streak)
    const sortedDates = [...dates].sort()

    return {
      id: habit.id,
      name: habit.name,
      createdAt: habit.createdAt,
      currentStreak: streak.current,
      longestStreak: habit.longestStreak,
      lastCheckedInDate: sortedDates.length > 0 ? (sortedDates.at(-1) ?? null) : null,
      isCheckedInToday: dates.includes(todayDate),
      buildingState,
    }
  })
}
