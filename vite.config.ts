import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  // ✅ optimizeDeps：预构建leaflet，解决构建卡死
  optimizeDeps: {
    include: ['leaflet', 'react-leaflet']
  },

  build: {
    // ✅ manualChunks 在这里，分包，把leaflet单独拆出来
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
