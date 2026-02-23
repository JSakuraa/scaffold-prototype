'use client'

import { useState, useTransition } from 'react'
import { createHabit } from '@/app/_actions/habits'

export default function ChatInput() {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const trimmed = value.trim()
    if (!trimmed) {
      setError('Please enter a habit description.')
      return
    }

    startTransition(async () => {
      const result = await createHabit(trimmed)
      if (result.success) {
        setValue('')
      } else {
        if (result.error === 'name_empty') {
          setError('Please enter a habit description.')
        } else if (result.error === 'name_too_long') {
          setError('Habit name must be 200 characters or fewer.')
        } else {
          setError('Something went wrong. Please try again.')
        }
      }
    })
  }

  return (
    <div
      className="border-t px-4 py-3"
      style={{
        background: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      {error && (
        <p className="text-sm mb-2" style={{ color: 'var(--color-danger)' }} role="alert">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="What habit will you build? AI suggestions coming soon…"
          maxLength={200}
          disabled={isPending}
          className="flex-1 text-sm px-3 py-2 rounded-lg outline-none transition-colors disabled:opacity-60"
          style={{
            background: 'var(--color-surface-raised)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text)',
          }}
          aria-label="Describe your new habit"
        />
        <button
          type="submit"
          disabled={isPending || !value.trim()}
          className="flex-shrink-0 px-4 py-2 text-sm font-medium rounded-lg transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: 'var(--color-primary)',
            color: 'var(--color-primary-fg)',
          }}
          aria-label="Add habit"
        >
          {isPending ? '…' : 'Add'}
        </button>
      </form>
    </div>
  )
}
