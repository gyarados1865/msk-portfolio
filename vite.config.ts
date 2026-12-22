import { defineConfig, loadEnv } from 'vite'
import { publicSnapshot } from './scripts/public-content'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(async ({ mode }) => ({
  define: {
    __PORTFOLIO__: JSON.stringify(
      await publicSnapshot(loadEnv(mode, process.cwd(), 'VITE_')),
    ),
  },
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  preview: { port: 4173 },
}))
