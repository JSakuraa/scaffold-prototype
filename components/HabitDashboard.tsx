import HabitCard from './HabitCard'
import type { HabitWithStreak } from '@/lib/types'

interface HabitDashboardProps {
  habits: HabitWithStreak[]
}

export default function HabitDashboard({ habits }: HabitDashboardProps) {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 p-4">
      {habits.map((habit) => (
        <HabitCard key={habit.id} habit={habit} />
      ))}
    </div>
  )
}
