import { describe, expect, it } from 'vitest'
import { SHORT_MAX_SCREENS, sessionTexts, shortSessionAsked, shortTexts } from './short.ts'
import { READING_TEXTS, type TextSetId } from './texts.ts'

const SETS = Object.keys(READING_TEXTS) as TextSetId[]

describe('shortTexts', () => {
  it('keeps the warm-up, the first text aloud and the silent text', () => {
    for (const id of SETS) {
      const full = READING_TEXTS[id]
      const short = shortTexts(full)
      expect(short.short).toBe(true)
      expect(short.warmup).toBe(full.warmup)
      expect(short.oral.map((t) => t.id)).toEqual([full.oral[0].id])
      expect(short.silent.id).toBe(full.silent.id)
    }
  })

  it('cuts a long text to its first screens and drops its question', () => {
    const full = READING_TEXTS.adults
    const short = shortTexts(full)
    for (const [cut, whole] of [[short.oral[0], full.oral[0]], [short.silent, full.silent]] as const) {
      expect(whole.screens.length).toBeGreaterThan(SHORT_MAX_SCREENS)
      expect(cut.screens).toEqual(whole.screens.slice(0, SHORT_MAX_SCREENS))
      expect(cut.question).toBeNull()
    }
  })

  it('leaves a text that already fits whole, with its question', () => {
    const full = READING_TEXTS.teens
    const short = shortTexts(full)
    expect(short.oral[0]).toBe(full.oral[0])
    expect(short.silent).toBe(full.silent)
    expect(short.silent.question).not.toBeNull()
  })

  it('is at most seven reading screens for any reader', () => {
    for (const id of SETS) {
      const short = shortTexts(READING_TEXTS[id])
      expect(1 + short.oral[0].screens.length + short.silent.screens.length, id).toBeLessThanOrEqual(1 + 2 * SHORT_MAX_SCREENS)
    }
  })
})

describe('sessionTexts', () => {
  it('is the whole set unless the short session was asked for', () => {
    const full = sessionTexts(READING_TEXTS.grade3, false)
    expect(full.short).toBe(false)
    expect(full.oral).toBe(READING_TEXTS.grade3.oral)
    expect(full.silent).toBe(READING_TEXTS.grade3.silent)
    expect(sessionTexts(READING_TEXTS.grade3, true)).toEqual(shortTexts(READING_TEXTS.grade3))
  })
})

describe('shortSessionAsked', () => {
  it('is on only with ?short=1', () => {
    expect(shortSessionAsked('?short=1')).toBe(true)
    expect(shortSessionAsked('?sim=1&short=1')).toBe(true)
    expect(shortSessionAsked('')).toBe(false)
    expect(shortSessionAsked('?short=0')).toBe(false)
    expect(shortSessionAsked('?short')).toBe(false)
  })
})
