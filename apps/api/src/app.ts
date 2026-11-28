import { CONTRACT_VERSION } from '@dyssolution/gaze'
import { Hono } from 'hono'
import type { Health } from './contract.ts'

// Every route lives under /api, so the web app and the server can share one
// address: the browser only ever talks to its own origin.
export const app = new Hono()

app.get('/api/health', (c) => {
  const body: Health = { ok: true, contractVersion: CONTRACT_VERSION }
  return c.json(body)
})
