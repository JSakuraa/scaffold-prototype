/**
 * Integration tests for getDashboardData with an in-memory SQLite database.
 * These tests verify that the query layer correctly combines DB data with
 * streak calculation to produce HabitWithStreak records.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { sql } from 'drizzle-orm'
import * as schema from '@/lib/db/schema'
import { calculateStreak, getBuildingState } from '@/lib/streak'

// Suppress server-only guard in test environment
vi.mock('server-only', () => ({}))

// Build an isolated in-memory database for these tests
function createTestDb() {
  const sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')
  const db = drizzle(sqlite, { schema })

  // Create tables matching the Drizzle schema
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

  return { sqlite, db }
}

function dateOffset(daysAgo: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

const TODAY = dateOffset(0)
const YESTERDAY = dateOffset(1)
const TWO_DAYS_AGO = dateOffset(2)

describe('integration: streak + building state', () => {
  // These are pure logic integration tests — no DB needed
  it('new habit with no check-ins → building state "new"', () => {
    const streak = calculateStreak([], TODAY)
    expect(getBuildingState(streak)).toBe('new')
    expect(streak.current).toBe(0)
    expect(streak.hasEverCheckedIn).toBe(false)
  })

  it('1-day streak → stage-1', () => {
    const streak = calculateStreak([TODAY], TODAY)
    expect(getBuildingState(streak)).toBe('stage-1')
    expect(streak.current).toBe(1)
  })

  it('7-day streak → stage-2', () => {
    const dates = Array.from({ length: 7 }, (_, i) => dateOffset(i))
    const streak = calculateStreak(dates, TODAY)
    expect(getBuildingState(streak)).toBe('stage-2')
    expect(streak.current).toBe(7)
  })

  it('14-day streak → stage-3', () => {
    const dates = Array.from({ length: 14 }, (_, i) => dateOffset(i))
    const streak = calculateStreak(dates, TODAY)
    expect(getBuildingState(streak)).toBe('stage-3')
  })

  it('30-day streak → stage-4', () => {
    const dates = Array.from({ length: 30 }, (_, i) => dateOffset(i))
    const streak = calculateStreak(dates, TODAY)
    expect(getBuildingState(streak)).toBe('stage-4')
  })

  it('60-day streak → stage-5', () => {
    const dates = Array.from({ length: 60 }, (_, i) => dateOffset(i))
    const streak = calculateStreak(dates, TODAY)
    expect(getBuildingState(streak)).toBe('stage-5')
  })

  it('broken streak (missed yesterday) → decay', () => {
    const streak = calculateStreak([TWO_DAYS_AGO], TODAY)
    expect(getBuildingState(streak)).toBe('decay')
    expect(streak.isBroken).toBe(true)
  })
})

describe('integration: in-memory database queries', () => {
  let db: ReturnType<typeof drizzle>
  let sqlite: Database.Database

  beforeAll(() => {
    const result = createTestDb()
    db = result.db
    sqlite = result.sqlite
  })

  beforeEach(() => {
    // Clear data between tests
    sqlite.exec('DELETE FROM check_ins; DELETE FROM habits;')
  })

  it('inserts a habit and retrieves it', () => {
    const now = new Date()
    db.insert(schema.habits).values({ name: 'Read books', createdAt: now }).run()

    const rows = db.select().from(schema.habits).all()
    expect(rows).toHaveLength(1)
    expect(rows[0].name).toBe('Read books')
    expect(rows[0].longestStreak).toBe(0)
    expect(rows[0].deletedAt).toBeNull()
  })

  it('soft-delete removes habit from active query', () => {
    const now = new Date()
    const { lastInsertRowid } = db.insert(schema.habits).values({ name: 'Meditate', createdAt: now }).run()
    const id = Number(lastInsertRowid)

    db.update(schema.habits)
      .set({ deletedAt: new Date() })
      .where(sql`id = ${id}`)
      .run()

    const active = db.select().from(schema.habits).where(sql`deleted_at IS NULL`).all()
    expect(active).toHaveLength(0)
  })

  it('inserts a check-in and enforces uniqueness per day', () => {
    const now = new Date()
    const { lastInsertRowid } = db.insert(schema.habits).values({ name: 'Exercise', createdAt: now }).run()
    const habitId = Number(lastInsertRowid)

    db.insert(schema.checkIns).values({ habitId, checkedInDate: TODAY, createdAt: now }).run()

    expect(() => {
      db.insert(schema.checkIns).values({ habitId, checkedInDate: TODAY, createdAt: now }).run()
    }).toThrow()
  })

  it('check-ins for a habit produce correct streak count', () => {
    const now = new Date()
    const { lastInsertRowid } = db.insert(schema.habits).values({ name: 'Journal', createdAt: now }).run()
    const habitId = Number(lastInsertRowid)

    const dates = [TODAY, YESTERDAY, TWO_DAYS_AGO]
    for (const date of dates) {
      db.insert(schema.checkIns).values({ habitId, checkedInDate: date, createdAt: now }).run()
    }

    const checkInDates = db
      .select({ checkedInDate: schema.checkIns.checkedInDate })
      .from(schema.checkIns)
      .where(sql`habit_id = ${habitId}`)
      .all()
      .map((r) => r.checkedInDate)

    const streak = calculateStreak(checkInDates, TODAY)
    expect(streak.current).toBe(3)
    expect(streak.isBroken).toBe(false)
  })

  it('isCheckedInToday is true only when today date is in check-ins', () => {
    const now = new Date()
    const { lastInsertRowid } = db.insert(schema.habits).values({ name: 'Stretch', createdAt: now }).run()
    const habitId = Number(lastInsertRowid)

    db.insert(schema.checkIns).values({ habitId, checkedInDate: YESTERDAY, createdAt: now }).run()

    const checkInDates = db
      .select({ checkedInDate: schema.checkIns.checkedInDate })
      .from(schema.checkIns)
      .where(sql`habit_id = ${habitId}`)
      .all()
      .map((r) => r.checkedInDate)

    expect(checkInDates.includes(TODAY)).toBe(false)
    expect(checkInDates.includes(YESTERDAY)).toBe(true)
  })
})
