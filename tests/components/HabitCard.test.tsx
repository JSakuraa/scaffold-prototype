import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import HabitCard from '@/components/HabitCard'
import type { HabitWithStreak } from '@/lib/types'

// Suppress server-only guard in test environment
vi.mock('server-only', () => ({}))

// Mock server actions
vi.mock('@/app/_actions/habits', () => ({
  checkInHabit: vi.fn().mockResolvedValue({
    success: true,
    newStreak: 2,
    longestStreak: 2,
    buildingState: 'stage-1',
  }),
  deleteHabit: vi.fn().mockResolvedValue({ success: true }),
}))

// Mock BuildingVisualization — SVG rendering is tested separately
vi.mock('@/components/buildings/BuildingVisualization', () => ({
  default: ({ buildingState }: { buildingState: string }) => (
    <div data-testid="building-visualization" data-state={buildingState} />
  ),
}))

const baseHabit: HabitWithStreak = {
  id: 1,
  name: 'Morning run',
  createdAt: new Date('2026-01-01'),
  currentStreak: 1,
  longestStreak: 5,
  lastCheckedInDate: null,
  isCheckedInToday: false,
  buildingState: 'stage-1',
}

describe('HabitCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the habit name', () => {
    render(<HabitCard habit={baseHabit} />)
    expect(screen.getByText('Morning run')).toBeInTheDocument()
  })

  it('renders the building visualization with correct state', () => {
    render(<HabitCard habit={baseHabit} />)
    const viz = screen.getByTestId('building-visualization')
    expect(viz).toBeInTheDocument()
    expect(viz).toHaveAttribute('data-state', 'stage-1')
  })

  it('shows current streak and best streak', () => {
    render(<HabitCard habit={baseHabit} />)
    expect(screen.getByText(/1 day/)).toBeInTheDocument()
    expect(screen.getByText(/Best: 5/)).toBeInTheDocument()
  })

  it('shows fire emoji for active streak', () => {
    render(<HabitCard habit={{ ...baseHabit, buildingState: 'stage-1' }} />)
    expect(screen.getByText(/🔥/)).toBeInTheDocument()
  })

  it('shows broken heart emoji for decayed building', () => {
    render(<HabitCard habit={{ ...baseHabit, buildingState: 'decay', currentStreak: 0 }} />)
    expect(screen.getByText(/💔/)).toBeInTheDocument()
  })

  it('shows "Check in today" button when not yet checked in', () => {
    render(<HabitCard habit={baseHabit} />)
    expect(screen.getByRole('button', { name: /check in today/i })).toBeInTheDocument()
  })

  it('disables check-in button when already checked in today', () => {
    render(<HabitCard habit={{ ...baseHabit, isCheckedInToday: true }} />)
    const btn = screen.getByRole('button', { name: /already checked in today/i })
    expect(btn).toBeDisabled()
    expect(btn).toHaveTextContent('✓ Done for today')
  })

  it('hides best streak label when longestStreak is 0', () => {
    render(<HabitCard habit={{ ...baseHabit, longestStreak: 0 }} />)
    expect(screen.queryByText(/Best:/)).not.toBeInTheDocument()
  })

  it('renders a delete button with accessible label', () => {
    render(<HabitCard habit={baseHabit} />)
    expect(screen.getByRole('button', { name: /delete habit: morning run/i })).toBeInTheDocument()
  })

  it('does not call deleteHabit when user cancels confirmation', async () => {
    const { deleteHabit } = await import('@/app/_actions/habits')
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    render(<HabitCard habit={baseHabit} />)
    fireEvent.click(screen.getByRole('button', { name: /delete habit/i }))

    expect(deleteHabit).not.toHaveBeenCalled()
  })

  it('calls deleteHabit when user confirms deletion', async () => {
    const { deleteHabit } = await import('@/app/_actions/habits')
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<HabitCard habit={baseHabit} />)
    fireEvent.click(screen.getByRole('button', { name: /delete habit/i }))

    await waitFor(() => {
      expect(deleteHabit).toHaveBeenCalledWith(1)
    })
  })
})
