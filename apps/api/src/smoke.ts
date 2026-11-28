// Run with plain Node (`npm run smoke`). The unit tests go through Vitest, which
// compiles TypeScript itself; this proves that Node alone can start the server
// from source, including the gaze package it imports.

import { app } from './app.ts'

const res = await app.request('/api/health')
if (!res.ok) throw new Error(`health check failed with status ${res.status}`)
console.log('[smoke] server starts from source:', JSON.stringify(await res.json()))
