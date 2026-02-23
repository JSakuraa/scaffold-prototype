import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['lib/**'],
      exclude: [
        'lib/types.ts',     // pure type declarations — no executable code
        'lib/db/index.ts',  // server-only singleton — not testable in jsdom
      ],
      thresholds: {
        lines: 80,
        branches: 80,
      },
    },
  },
})
