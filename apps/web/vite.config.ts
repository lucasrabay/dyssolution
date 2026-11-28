import { execFileSync } from 'node:child_process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** The commit the app is built from, for the session data file. 'unknown' outside a git checkout. */
function commit(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || 'unknown'
  } catch {
    return 'unknown'
  }
}

// 5273 rather than Vite's usual 5173, which the dysdetect prototype uses.
// /api is forwarded to the server, so the browser only talks to this address.
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_COMMIT__: JSON.stringify(commit()),
  },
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
