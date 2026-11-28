import { describe, expect, it } from 'vitest'
import { DEMO_RECORD, DEMO_RECORD_INCONCLUSIVE, DEMO_RECORD_LOW } from './demo.ts'
import { measuredIndicators, outcomeOf } from './outcome.ts'
import { scoreRecord } from './scoring.ts'

describe('outcome (decision 0007)', () => {
  it('lists the indicators found, never a level', () => {
    const o = outcomeOf(scoreRecord(DEMO_RECORD))
    expect(o.kind).toBe('indicators')
    if (o.kind === 'indicators') expect(o.indicators.map((f) => f.id).sort()).toEqual(['silentWpm', 'wcpm'])
  })
  it('a clean session is "none", not reassurance', () => {
    expect(outcomeOf(scoreRecord(DEMO_RECORD_LOW)).kind).toBe('none')
    expect(measuredIndicators(scoreRecord(DEMO_RECORD_LOW))).toHaveLength(2)
  })
  it('a reading that fails its quality limits is unmeasurable, with reasons', () => {
    const o = outcomeOf(scoreRecord(DEMO_RECORD_INCONCLUSIVE))
    expect(o.kind).toBe('unmeasurable')
    if (o.kind === 'unmeasurable') expect(o.reasons).toContain('calibration')
  })
  it('eye-voice span is a research measure, not an indicator', () => {
    const o = outcomeOf(scoreRecord(DEMO_RECORD))
    if (o.kind === 'indicators') expect(o.indicators.some((f) => f.id === 'eyeVoiceSpan')).toBe(false)
  })
})
