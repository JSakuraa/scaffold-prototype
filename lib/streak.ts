import type { BuildingState, StreakResult } from './types'

/**
 * Calculate the current streak from an array of check-in date strings.
 *
 * @param checkInDates - Array of "YYYY-MM-DD" strings (may be unsorted)
 * @param todayDate    - Today's local date as "YYYY-MM-DD"
 */
export function calculateStreak(
  checkInDates: string[],
  todayDate: string,
): StreakResult {
  if (checkInDates.length === 0) {
    return { current: 0, isBroken: false, hasEverCheckedIn: false }
  }

  // Deduplicate and sort descending
  const sorted = [...new Set(checkInDates)].sort((a, b) => (a > b ? -1 : 1))
  const mostRecent = sorted[0]

  const diffDays = daysBetween(mostRecent, todayDate)

  // Gap of 2+ days means the streak is broken
  if (diffDays >= 2) {
    return { current: 0, isBroken: true, hasEverCheckedIn: true }
  }

  // Count consecutive days backwards from the most recent check-in
  let count = 1
  for (let i = 1; i < sorted.length; i++) {
    const gap = daysBetween(sorted[i], sorted[i - 1])
    if (gap === 1) {
      count++
    } else {
      break
    }
  }

  return { current: count, isBroken: false, hasEverCheckedIn: true }
}

/**
 * Determine the building visual state from a streak result.
 */
export function getBuildingState(streak: StreakResult): BuildingState {
  if (!streak.hasEverCheckedIn) return 'new'
  if (streak.isBroken) return 'decay'
  if (streak.current >= 60) return 'stage-5'
  if (streak.current >= 30) return 'stage-4'
  if (streak.current >= 14) return 'stage-3'
  if (streak.current >= 7) return 'stage-2'
  return 'stage-1'
}

/**
 * Calculate the number of calendar days from `earlier` to `later`.
 * Both strings are "YYYY-MM-DD". Returns a non-negative integer.
 * Returns negative if `later` is before `earlier`.
 */
function daysBetween(earlier: string, later: string): number {
  const msPerDay = 86_400_000
  const d1 = new Date(`${earlier}T00:00:00Z`).getTime()
  const d2 = new Date(`${later}T00:00:00Z`).getTime()
  return Math.round((d2 - d1) / msPerDay)
}
