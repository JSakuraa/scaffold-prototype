import { integer, text, sqliteTable, unique } from 'drizzle-orm/sqlite-core'

export const habits = sqliteTable('habits', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
  longestStreak: integer('longest_streak').notNull().default(0),
})

export const checkIns = sqliteTable(
  'check_ins',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    habitId: integer('habit_id')
      .notNull()
      .references(() => habits.id),
    checkedInDate: text('checked_in_date').notNull(), // "YYYY-MM-DD"
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [unique('unique_habit_day').on(table.habitId, table.checkedInDate)],
)

export type Habit = typeof habits.$inferSelect
export type NewHabit = typeof habits.$inferInsert
export type CheckIn = typeof checkIns.$inferSelect
export type NewCheckIn = typeof checkIns.$inferInsert
