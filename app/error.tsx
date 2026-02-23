'use client'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-4 px-6 py-16 text-center">
      <div className="text-4xl">⚠️</div>
      <div>
        <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
          Something went wrong
        </h2>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {error.message || 'An unexpected error occurred.'}
        </p>
      </div>
      <button
        type="button"
        onClick={reset}
        className="px-4 py-2 text-sm font-medium rounded-lg"
        style={{
          background: 'var(--color-primary)',
          color: 'var(--color-primary-fg)',
        }}
      >
        Try again
      </button>
    </div>
  )
}
