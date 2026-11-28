import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 5273 rather than Vite's usual 5173, which the dysdetect prototype uses.
// /api is forwarded to the server, so the browser only talks to this address.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5273,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
  preview: {
    port: 5273,
    strictPort: true,
  },
})
