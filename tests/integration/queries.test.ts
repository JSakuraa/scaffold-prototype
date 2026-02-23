/**
 * Tests for getDashboardData — uses a vi.mock to replace the db singleton
 * with an in-memory SQLite database, keeping tests fast and hermetic.
 */
import { vi, describe, it, expect, beforeEach } from 'vitest'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '@/lib/db/schema'

vi.mock('server-only', () => ({}))

// Build the in-memory db before module mocks are applied.
// vi.mock factories run lazily, so referencing testDb from the outer scope works.
const sqlite = new Database(':memory:')
sqlite.pragma('foreign_keys = ON')
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    deleted_at INTEGER,
    longest_streak INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS check_ins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habit_id INTEGER NOT NULL REFERENCES habits(id),
    checked_in_date TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (habit_id, checked_in_date)
  );
`)
const testDb = drizzle(sqlite, { schema })

vi.mock('@/lib/db/index', () => ({ db: testDb }))

// Import AFTER mocks are registered
const { getDashboardData } = await import('@/lib/queries')

function dateOffset(daysAgo: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

const TODAY = dateOffset(0)
const YESTERDAY = dateOffset(1)

describe('getDashboardData', () => {
  beforeEach(() => {
    sqlite.exec('DELETE FROM check_ins; DELETE FROM habits;')
  })

  it('returns empty array when no habits exist', async () => {
    const result = await getDashboardData(TODAY)
    expect(result).toEqual([])
  })

  it('returns a habit with buildingState "new" when no check-ins', async () => {
    testDb.insert(schema.habits).values({ name: 'Meditate', createdAt: new Date() }).run()

    const result = await getDashboardData(TODAY)
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Meditate')
    expect(result[0].buildingState).toBe('new')
    expect(result[0].currentStreak).toBe(0)
    expect(result[0].isCheckedInToday).toBe(false)
  })

  it('returns buildingState "stage-1" after first check-in today', async () => {
    const { lastInsertRowid } = testDb.insert(schema.habits).values({ name: 'Read', createdAt: new Date() }).run()
    const habitId = Number(lastInsertRowid)
    testDb.insert(schema.checkIns).values({ habitId, checkedInDate: TODAY, createdAt: new Date() }).run()

    const result = await getDashboardData(TODAY)
    expect(result[0].buildingState).toBe('stage-1')
    expect(result[0].currentStreak).toBe(1)
    expect(result[0].isCheckedInToday).toBe(true)
  })

  it('correctly marks isCheckedInToday false when last check-in was yesterday', async () => {
    const { lastInsertRowid } = testDb.insert(schema.habits).values({ name: 'Exercise', createdAt: new Date() }).run()
    const habitId = Number(lastInsertRowid)
    testDb.insert(schema.checkIns).values({ habitId, checkedInDate: YESTERDAY, createdAt: new Date() }).run()

    const result = await getDashboardData(TODAY)
    expect(result[0].isCheckedInToday).toBe(false)
    expect(result[0].currentStreak).toBe(1) // still active (checked in yesterday)
  })

  it('excludes soft-deleted habits', async () => {
    testDb.insert(schema.habits).values({ name: 'Deleted', createdAt: new Date(), deletedAt: new Date() }).run()
    testDb.insert(schema.habits).values({ name: 'Active', createdAt: new Date() }).run()

    const result = await getDashboardData(TODAY)
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Active')
  })

  it('returns habits ordered by createdAt ascending', async () => {
    const earlier = new Date(Date.now() - 10_000)
    const later = new Date()
    testDb.insert(schema.habits).values({ name: 'Second', createdAt: later }).run()
    testDb.insert(schema.habits).values({ name: 'First', createdAt: earlier }).run()

    const result = await getDashboardData(TODAY)
    expect(result[0].name).toBe('First')
    expect(result[1].name).toBe('Second')
  })

  it('returns the longestStreak stored on the habit row', async () => {
    testDb.insert(schema.habits).values({ name: 'Run', createdAt: new Date(), longestStreak: 42 }).run()

    const result = await getDashboardData(TODAY)
    expect(result[0].longestStreak).toBe(42)
  })
})
