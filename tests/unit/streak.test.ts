import { describe, it, expect } from 'vitest'
import { calculateStreak, getBuildingState } from '../../lib/streak'
import type { StreakResult } from '../../lib/types'

// Helper: generate YYYY-MM-DD strings by offsetting days from today
function dateOffset(daysAgo: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

const TODAY = dateOffset(0)
const YESTERDAY = dateOffset(1)
const TWO_DAYS_AGO = dateOffset(2)
const THREE_DAYS_AGO = dateOffset(3)

// ─────────────────────────────────────────────────────────────────────────────
// calculateStreak
// ─────────────────────────────────────────────────────────────────────────────

describe('calculateStreak', () => {
  it('returns base result for no check-ins', () => {
    expect(calculateStreak([], TODAY)).toEqual({
      current: 0,
      isBroken: false,
      hasEverCheckedIn: false,
    })
  })

  it('returns streak of 1 when only checked in today', () => {
    const result = calculateStreak([TODAY], TODAY)
    expect(result).toEqual({ current: 1, isBroken: false, hasEverCheckedIn: true })
  })

  it('returns streak of 1 when only checked in yesterday', () => {
    const result = calculateStreak([YESTERDAY], TODAY)
    expect(result).toEqual({ current: 1, isBroken: false, hasEverCheckedIn: true })
  })

  it('returns streak of 2 for consecutive check-ins yesterday and today', () => {
    const result = calculateStreak([TODAY, YESTERDAY], TODAY)
    expect(result.current).toBe(2)
    expect(result.isBroken).toBe(false)
  })

  it('counts 3 consecutive days correctly', () => {
    const dates = [TODAY, YESTERDAY, TWO_DAYS_AGO]
    expect(calculateStreak(dates, TODAY).current).toBe(3)
  })

  it('stops counting at the first gap in consecutive days', () => {
    // Gap between THREE_DAYS_AGO and YESTERDAY (skipped TWO_DAYS_AGO)
    const dates = [TODAY, YESTERDAY, THREE_DAYS_AGO]
    expect(calculateStreak(dates, TODAY).current).toBe(2)
  })

  it('marks streak as broken when last check-in was 2 days ago', () => {
    const result = calculateStreak([TWO_DAYS_AGO], TODAY)
    expect(result).toEqual({ current: 0, isBroken: true, hasEverCheckedIn: true })
  })

  it('marks streak as broken when last check-in was 3+ days ago', () => {
    const result = calculateStreak([THREE_DAYS_AGO], TODAY)
    expect(result.isBroken).toBe(true)
    expect(result.current).toBe(0)
  })

  it('handles unsorted input dates correctly', () => {
    const dates = [TWO_DAYS_AGO, TODAY, YESTERDAY]
    expect(calculateStreak(dates, TODAY).current).toBe(3)
  })

  it('deduplicates duplicate dates', () => {
    const dates = [TODAY, TODAY, YESTERDAY]
    expect(calculateStreak(dates, TODAY).current).toBe(2)
  })

  it('returns streak of 6 for 6 consecutive days', () => {
    const dates = Array.from({ length: 6 }, (_, i) => dateOffset(i))
    expect(calculateStreak(dates, TODAY).current).toBe(6)
  })

  it('returns streak of 7 for 7 consecutive days', () => {
    const dates = Array.from({ length: 7 }, (_, i) => dateOffset(i))
    expect(calculateStreak(dates, TODAY).current).toBe(7)
  })

  it('returns streak of 14 for 14 consecutive days', () => {
    const dates = Array.from({ length: 14 }, (_, i) => dateOffset(i))
    expect(calculateStreak(dates, TODAY).current).toBe(14)
  })

  it('returns streak of 30 for 30 consecutive days', () => {
    const dates = Array.from({ length: 30 }, (_, i) => dateOffset(i))
    expect(calculateStreak(dates, TODAY).current).toBe(30)
  })

  it('returns streak of 60 for 60 consecutive days', () => {
    const dates = Array.from({ length: 60 }, (_, i) => dateOffset(i))
    expect(calculateStreak(dates, TODAY).current).toBe(60)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// getBuildingState
// ─────────────────────────────────────────────────────────────────────────────

describe('getBuildingState', () => {
  const make = (current: number, isBroken: boolean, hasEverCheckedIn: boolean): StreakResult => ({
    current,
    isBroken,
    hasEverCheckedIn,
  })

  it('returns "new" when hasEverCheckedIn is false', () => {
    expect(getBuildingState(make(0, false, false))).toBe('new')
  })

  it('returns "decay" when streak is broken', () => {
    expect(getBuildingState(make(0, true, true))).toBe('decay')
  })

  it('returns "stage-1" for streak of 1', () => {
    expect(getBuildingState(make(1, false, true))).toBe('stage-1')
  })

  it('returns "stage-1" for streak of 6', () => {
    expect(getBuildingState(make(6, false, true))).toBe('stage-1')
  })

  it('returns "stage-2" for streak of 7', () => {
    expect(getBuildingState(make(7, false, true))).toBe('stage-2')
  })

  it('returns "stage-2" for streak of 13', () => {
    expect(getBuildingState(make(13, false, true))).toBe('stage-2')
  })

  it('returns "stage-3" for streak of 14', () => {
    expect(getBuildingState(make(14, false, true))).toBe('stage-3')
  })

  it('returns "stage-3" for streak of 29', () => {
    expect(getBuildingState(make(29, false, true))).toBe('stage-3')
  })

  it('returns "stage-4" for streak of 30', () => {
    expect(getBuildingState(make(30, false, true))).toBe('stage-4')
  })

  it('returns "stage-4" for streak of 59', () => {
    expect(getBuildingState(make(59, false, true))).toBe('stage-4')
  })

  it('returns "stage-5" for streak of 60', () => {
    expect(getBuildingState(make(60, false, true))).toBe('stage-5')
  })

  it('returns "stage-5" for streak of 1000', () => {
    expect(getBuildingState(make(1000, false, true))).toBe('stage-5')
  })
})
