import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { localSnapshot } from './scripts/public-content'

export default defineConfig({
  define: { __PORTFOLIO__: JSON.stringify(localSnapshot()) },
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
})
