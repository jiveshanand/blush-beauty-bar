import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration for Blush Beauty Bar frontend
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // During local dev (npm run dev), proxy API calls to Express backend
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
})
