import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // En développement, /api est relayé vers le backend lancé sur le port 8000.
    proxy: { '/api': 'http://localhost:8000', '/health': 'http://localhost:8000' },
  },
  test: { environment: 'jsdom', setupFiles: './src/test-setup.js' },
})
