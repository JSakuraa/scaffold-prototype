import { getDashboardData } from '@/lib/queries'
import HabitDashboard from '@/components/HabitDashboard'
import EmptyState from '@/components/EmptyState'
import ChatInput from '@/components/ChatInput'

export default async function DashboardPage() {
  // Use UTC date for server-side consistency; check-ins supply local date client-side
  const todayDate = new Date().toISOString().split('T')[0]
  const habits = await getDashboardData(todayDate)

  return (
    <div
      className="flex flex-col h-screen"
      style={{ background: 'var(--color-background)' }}
    >
      {/* Header */}
      <header
        className="flex items-center px-4 py-3 border-b shrink-0"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
          🏙️ Habit Builder
        </h1>
      </header>

      {/* Main scrollable area */}
      <main className="flex-1 overflow-y-auto">
        {habits.length === 0 ? (
          <EmptyState />
        ) : (
          <HabitDashboard habits={habits} />
        )}
      </main>

      {/* Fixed chat input at the bottom */}
      <ChatInput />
    </div>
  )
}
