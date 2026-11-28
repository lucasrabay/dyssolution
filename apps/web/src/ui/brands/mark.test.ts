import { describe, expect, it } from 'vitest'
import { MARK_D, MARK_EYE, MARK_PUPIL } from './mark.ts'

// See brands.test.ts: the web project has no Node types.
const { readFileSync } = (
  globalThis as unknown as { process: { getBuiltinModule(id: 'node:fs'): { readFileSync(path: URL, enc: 'utf8'): string } } }
).process.getBuiltinModule('node:fs')

describe('the mark', () => {
  it('the favicon draws the same shape as the app and the PDF', () => {
    const svg = readFileSync(new URL('../../../public/favicon.svg', import.meta.url), 'utf8')
    expect(svg).toContain(`d="${MARK_D}"`)
    expect(svg).toContain(`d="${MARK_EYE}"`)
    expect(svg).toContain(`cx="${MARK_PUPIL.cx}" cy="${MARK_PUPIL.cy}" r="${MARK_PUPIL.r}"`)
  })

  it('uses only absolute moves, lines and cubic curves, which every renderer and pdf-lib draw alike', () => {
    for (const d of [MARK_D, MARK_EYE]) expect(d).toMatch(/^[MHCZ0-9. ]+$/)
  })

  it('looks ahead: the pupil sits right of the eye’s centre, inside the eye', () => {
    expect(MARK_PUPIL.cx).toBeGreaterThan(17)
    expect(MARK_PUPIL.cx + MARK_PUPIL.r).toBeLessThan(24)
  })
})
