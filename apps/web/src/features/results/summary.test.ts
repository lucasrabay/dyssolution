import { describe, expect, it } from 'vitest'
import { STRING_TABLES } from '../../i18n/index.tsx'
import '../../i18n/claims.ts'
import type { useClaims } from '../../i18n/claims.ts'
import { DEMO_RECORD, DEMO_RECORD_INCONCLUSIVE } from './demo.ts'
import { flagText, inUnit, num } from './format.ts'
import { encodeQr } from './qr.ts'
import { scoreRecord } from './scoring.ts'
import { RESULT_STRINGS } from './strings.ts'
import { ascii, buildPayload, summaryText } from './summary.ts'

const claims = STRING_TABLES.claims as unknown as { pt: ReturnType<typeof useClaims>; en: ReturnType<typeof useClaims> }

describe('formatting', () => {
  it('uses the decimal comma in Portuguese', () => {
    expect(num(2.25, 1, 'pt')).toBe('2,3')
    expect(num(2.25, 1, 'en')).toBe('2.3')
    expect(inUnit('pseudoword', 0.583, RESULT_STRINGS.pt, 'pt')).toBe('58%')
  })
  it('explains the word-length flag with numbers and the reference', () => {
    const f = scoreRecord(DEMO_RECORD).features.find((x) => x.id === 'wordLength')!
    const text = flagText(f, RESULT_STRINGS.pt, 'pt', 3)
    expect(text).toMatch(/^Palavras longas foram reconhecidas 2,\d× mais devagar que as curtas \(referência: ~1,4×/)
  })
  it('has the same keys in both languages', () => {
    expect(Object.keys(RESULT_STRINGS.en).sort()).toEqual(Object.keys(RESULT_STRINGS.pt).sort())
  })
})

describe('report payload', () => {
  const s = scoreRecord(DEMO_RECORD)
  const p = buildPayload(DEMO_RECORD, s)
  it('holds derived numbers only', () => {
    const json = JSON.stringify(p)
    expect(json).not.toMatch(/segments|trials|lineTimesMs|session|dwell|startMs/)
    expect(p.notDiagnosis).toBe(true)
    expect(p.level).toBe('elevado')
    expect(p.flags.length).toBeLessThanOrEqual(5)
    expect(p.date).toBe('2026-11-28')
    expect(p.simulated).toBe(true)
  })
  it('drops gaze quality when gaze was ignored', () => {
    const v = scoreRecord(DEMO_RECORD_INCONCLUSIVE, { ignoreGaze: true })
    const q = buildPayload(DEMO_RECORD_INCONCLUSIVE, v).quality
    expect(q).toEqual({ calibrationDeg: null, precisionDeg: null, hz: null, linesPct: null })
  })
})

describe('QR summary text', () => {
  const s = scoreRecord(DEMO_RECORD)
  const p = buildPayload(DEMO_RECORD, s)
  it('is plain ASCII, says it is not a diagnosis, and fits a printable QR code', () => {
    for (const lang of ['pt', 'en'] as const) {
      const text = summaryText(p, RESULT_STRINGS[lang], claims[lang], lang)
      expect(text).toMatch(/^[\x20-\x7e\n]+$/)
      expect(text).toMatch(lang === 'pt' ? /NAO E DIAGNOSTICO/ : /NOT A DIAGNOSIS/)
      expect(text).toContain('2026-11-28')
      expect(encodeQr(text, 'M').version).toBeLessThanOrEqual(18)
    }
  })
  it('folds accents', () => {
    expect(ascii('decodificação 2,3× 2,1°')).toBe('decodificacao 2,3x 2,1 graus')
  })
})
