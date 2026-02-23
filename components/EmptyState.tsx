export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-6 px-6 py-16 text-center">
      {/* Illustration */}
      <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl"
        style={{ background: 'var(--color-surface-raised)' }}>
        🏗️
      </div>

      <div className="max-w-xs">
        <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
          Start building your first habit
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          Every great building starts with a foundation. Type a habit in the box below and
          watch your building rise with every day you show up.
        </p>
      </div>

      {/* Arrow pointing down to the chat input */}
      <div className="flex flex-col items-center gap-1 mt-2" style={{ color: 'var(--color-text-muted)' }}>
        <span className="text-sm">Use the input below to get started</span>
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 animate-bounce"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <polyline points="19 12 12 19 5 12" />
        </svg>
      </div>
    </div>
  )
}
