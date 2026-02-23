'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db/index'
import { habits, checkIns } from '@/lib/db/schema'
import { calculateStreak, getBuildingState } from '@/lib/streak'
import type { CreateHabitResult, CheckInResult, DeleteHabitResult } from '@/lib/types'

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

export async function createHabit(name: string): Promise<CreateHabitResult> {
  try {
    const trimmed = name.trim()
    if (!trimmed) {
      return { success: false, error: 'name_empty' }
    }
    if (trimmed.length > 200) {
      return { success: false, error: 'name_too_long' }
    }

    const [habit] = db
      .insert(habits)
      .values({ name: trimmed, createdAt: new Date(), longestStreak: 0 })
      .returning()
      .all()

    revalidatePath('/')
    return { success: true, habit: { id: habit.id, name: habit.name, createdAt: habit.createdAt } }
  } catch {
    return { success: false, error: 'server_error' }
  }
}

export async function checkInHabit(
  habitId: number,
  localDate: string,
): Promise<CheckInResult> {
  try {
    if (!DATE_REGEX.test(localDate)) {
      return { success: false, error: 'invalid_date' }
    }

    const habit = db
      .select()
      .from(habits)
      .where(eq(habits.id, habitId))
      .get()

    if (!habit || habit.deletedAt !== null) {
      return { success: false, error: 'habit_not_found' }
    }

    try {
      db.insert(checkIns)
        .values({ habitId, checkedInDate: localDate, createdAt: new Date() })
        .run()
    } catch (err) {
      // Unique constraint violation = already checked in today
      if (err instanceof Error && err.message.includes('UNIQUE')) {
        return { success: false, error: 'already_checked_in' }
      }
      throw err
    }

    // Recalculate streak
    const allDates = db
      .select({ checkedInDate: checkIns.checkedInDate })
      .from(checkIns)
      .where(eq(checkIns.habitId, habitId))
      .all()
      .map((r) => r.checkedInDate)

    const streak = calculateStreak(allDates, localDate)
    const buildingState = getBuildingState(streak)

    // Update longest streak if new record
    if (streak.current > habit.longestStreak) {
      db.update(habits)
        .set({ longestStreak: streak.current })
        .where(eq(habits.id, habitId))
        .run()
    }

    revalidatePath('/')
    return {
      success: true,
      newStreak: streak.current,
      longestStreak: Math.max(streak.current, habit.longestStreak),
      buildingState,
    }
  } catch {
    return { success: false, error: 'server_error' }
  }
}

export async function deleteHabit(habitId: number): Promise<DeleteHabitResult> {
  try {
    const habit = db
      .select()
      .from(habits)
      .where(eq(habits.id, habitId))
      .get()

    if (!habit || habit.deletedAt !== null) {
      return { success: false, error: 'habit_not_found' }
    }

    db.update(habits)
      .set({ deletedAt: new Date() })
      .where(eq(habits.id, habitId))
      .run()

    revalidatePath('/')
    return { success: true }
  } catch {
    return { success: false, error: 'server_error' }
  }
}
