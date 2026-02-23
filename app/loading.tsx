export default function Loading() {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 p-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl p-4 flex flex-col gap-3 animate-pulse"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          {/* Habit name skeleton */}
          <div
            className="h-4 w-3/4 rounded"
            style={{ background: 'var(--color-surface-raised)' }}
          />

          {/* Streak badge skeleton */}
          <div
            className="h-6 w-1/3 rounded-full"
            style={{ background: 'var(--color-surface-raised)' }}
          />

          {/* Action buttons skeleton */}
          <div className="flex gap-2 mt-auto pt-1">
            <div
              className="flex-1 h-8 rounded-lg"
              style={{ background: 'var(--color-surface-raised)' }}
            />
            <div
              className="w-8 h-8 rounded-lg"
              style={{ background: 'var(--color-surface-raised)' }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
