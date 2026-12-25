import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { emptySnapshot } from './scripts/public-content'

export default defineConfig({
  define: { __PORTFOLIO__: JSON.stringify(emptySnapshot()) },
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
})
