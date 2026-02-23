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
  | { success: true; habit: { id: number; name: string; createdAt: Date } }
  | { success: false; error: 'name_empty' | 'name_too_long' | 'server_error' }

export type CheckInResult =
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

export type DeleteHabitResult =
  | { success: true }
  | { success: false; error: 'habit_not_found' | 'server_error' }
