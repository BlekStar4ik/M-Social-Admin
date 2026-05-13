import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const sharedPath = path.resolve('src/styles/_shared.scss').replace(/\\/g, '/')

export default defineConfig({
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "${sharedPath}" as *;\n`,
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      
      '/api/upload': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
     
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
