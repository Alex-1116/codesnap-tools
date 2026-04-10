import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-ignore
import electron from 'vite-electron-plugin'
import renderer from 'vite-plugin-electron-renderer'
import path from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  plugins: [
    react(),
    electron({
      include: ['electron'],
      outDir: 'dist-electron'
    }),
    renderer()
  ],
  server: {
    port: 3000
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
})
