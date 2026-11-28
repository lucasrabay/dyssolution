import { describe, expect, it } from 'vitest'
import type { AssessmentRecord } from '../assessment/types.ts'
import { DEMO_RECORD_LOW } from './demo.ts'
import { scoreRecord, sessionLinePct, voiceOnlyByDefault } from './scoring.ts'

/** The low demo record with the line counts of a session (test log T22). */
function withLines(oral: { lines: number; timed: number } | undefined, silent: { lines: number; timed: number } | undefined, silentPct: number | null): AssessmentRecord {
  const m = DEMO_RECORD_LOW.modules
  return {
    ...DEMO_RECORD_LOW,
    modules: {
      ...m,
      oralReading: m.oralReading && { ...m.oralReading, lineShare: oral },
      silentReading: m.silentReading && { ...m.silentReading, assignableLinePct: silentPct, lineShare: silent },
    },
  }
}

describe('sessionLinePct', () => {
  it('pools the lines read aloud and silently', () => {
    expect(sessionLinePct(withLines({ lines: 36, timed: 30 }, { lines: 10, timed: 0 }, 0))).toBe(65)
  })
  it('falls back to the silent share for records without the counts', () => {
    expect(sessionLinePct(withLines(undefined, undefined, 40))).toBe(40)
  })
  it('a skimmed silent text no longer refuses a session whose reading aloud was followed', () => {
    expect(scoreRecord(withLines({ lines: 36, timed: 30 }, { lines: 10, timed: 0 }, 0)).reasons).not.toContain('lines')
  })
})

describe('voiceOnlyByDefault', () => {
  // The session of 2026-11-28 17:58: calibration 2.3°, 20 of 46 lines timed.
  const linesShort = withLines({ lines: 36, timed: 20 }, { lines: 10, timed: 0 }, 0)
  it('shows the result without gaze when only the lines fell short', () => {
    expect(scoreRecord(linesShort).reasons).toEqual(['lines'])
    expect(voiceOnlyByDefault(linesShort)).toBe(true)
    expect(scoreRecord(linesShort, { ignoreGaze: true }).level).not.toBe('inconclusivo')
  })
  it('still asks for a new session when the calibration failed', () => {
    const m = linesShort.modules
    const bad: AssessmentRecord = { ...linesShort, modules: { ...m, calibration: m.calibration && { ...m.calibration, passed: false } } }
    expect(voiceOnlyByDefault(bad)).toBe(false)
  })
  it('does nothing when the lines were followed', () => {
    expect(voiceOnlyByDefault(DEMO_RECORD_LOW)).toBe(false)
  })
})
