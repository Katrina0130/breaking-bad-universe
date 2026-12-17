import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/breaking-bad-universe/',
  plugins: [react()],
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
  }, 
})
