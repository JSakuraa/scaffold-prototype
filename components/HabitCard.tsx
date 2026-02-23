'use client'

import { useOptimistic, useTransition } from 'react'
import { checkInHabit, deleteHabit } from '@/app/_actions/habits'
import type { HabitWithStreak } from '@/lib/types'
import BuildingVisualization from './buildings/BuildingVisualization'

interface HabitCardProps {
  habit: HabitWithStreak
}

export default function HabitCard({ habit }: HabitCardProps) {
  // Optimistic streak value — shown immediately before the server confirms
  const [optimisticStreak, addOptimisticStreak] = useOptimistic(
    habit.currentStreak,
    (current: number) => current + 1,
  )
  const [optimisticCheckedIn, setOptimisticCheckedIn] = useOptimistic(
    habit.isCheckedInToday,
    () => true,
  )

  const [isPending, startTransition] = useTransition()

  // Today's local date in YYYY-MM-DD format (sv locale uses ISO format)
  const todayLocalDate = new Date().toLocaleDateString('sv')

  async function handleCheckIn() {
    startTransition(async () => {
      addOptimisticStreak(undefined)
      setOptimisticCheckedIn(undefined)
      await checkInHabit(habit.id, todayLocalDate)
    })
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${habit.name}"? This cannot be undone.`)) return
    await deleteHabit(habit.id)
  }

  const isCheckedIn = optimisticCheckedIn
  const displayStreak = optimisticStreak
  const isDecay = habit.buildingState === 'decay'

  return (
    <article
      className="rounded-xl p-4 flex flex-col gap-3"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      {/* Building visualization */}
      <div className="w-full aspect-3/4 flex items-center justify-center px-4">
        <BuildingVisualization buildingState={habit.buildingState} className="w-full h-full" />
      </div>

      {/* Habit name */}
      <h3 className="font-semibold text-base leading-snug" style={{ color: 'var(--color-text)' }}>
        {habit.name}
      </h3>

      {/* Streak info */}
      <div className="flex items-center gap-2">
        <span
          className="inline-flex items-center gap-1 text-sm font-medium px-2 py-0.5 rounded-full"
          style={{
            background: isDecay
              ? 'var(--color-surface-raised)'
              : 'color-mix(in srgb, var(--color-streak-active) 15%, transparent)',
            color: isDecay
              ? 'var(--color-streak-broken)'
              : 'var(--color-streak-fire)',
          }}
        >
          {isDecay ? '💔' : '🔥'} {displayStreak} {displayStreak === 1 ? 'day' : 'days'}
        </span>
        {habit.longestStreak > 0 && (
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Best: {habit.longestStreak}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-auto pt-1">
        <button
          type="button"
          onClick={isCheckedIn ? undefined : handleCheckIn}
          disabled={isCheckedIn || isPending}
          className="flex-1 text-sm font-medium px-3 py-1.5 rounded-lg transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: 'var(--color-primary)',
            color: 'var(--color-primary-fg)',
          }}
          aria-label={isCheckedIn ? 'Already checked in today' : 'Check in today'}
          title={isCheckedIn ? 'Already checked in today' : undefined}
        >
          {isCheckedIn ? '✓ Done for today' : isPending ? '…' : 'Check in today'}
        </button>

        {/* Delete button */}
        <button
          type="button"
          onClick={handleDelete}
          className="p-1.5 rounded-lg transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
          aria-label={`Delete habit: ${habit.name}`}
          title="Delete habit"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
      </div>
    </article>
  )
}
