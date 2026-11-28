import { CONTRACT_VERSION } from '@dyssolution/gaze'
import { describe, expect, it } from 'vitest'
import { app } from './app.ts'

describe('GET /api/health', () => {
  it('answers with the contract version the server was built against', async () => {
    const res = await app.request('/api/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, contractVersion: CONTRACT_VERSION })
  })

  it('does not answer outside /api', async () => {
    const res = await app.request('/health')
    expect(res.status).toBe(404)
  })
})
