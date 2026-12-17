import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/breaking-bad-universe/',
  optimizeDeps: {
    include: ['leaflet', 'react-leaflet']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          leaflet: ['leaflet', 'react-leaflet']
        }
      }
    },
    chunkSizeWarningLimit: 800
  }
})
