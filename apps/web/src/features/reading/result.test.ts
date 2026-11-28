import { describe, expect, it } from 'vitest'
import type { ReadingTextResult, TextGazeRecord } from '../assessment/types.ts'
import { CONTRACT_VERSION } from '@dyssolution/gaze'
import { assignableLinePct, mergeScreenResults, textResult, unassignableLines } from './result.ts'
import { buildPrerecorded, isPrerecorded, syntheticLayout } from './prerecorded.ts'
import type { ReadingTrace } from './timeline.ts'

const LINES = ['gato bola', 'pato sapo']

const trace = (over: Partial<ReadingTrace> = {}): ReadingTrace => ({
  textId: 't1', lines: LINES, kind: 'oral', durationMs: 6000,
  gaze: [{ t: 0, line: 0, fx: 0, fy: 0.2 }, { t: 1500, line: 1, fx: 0, fy: 0.7 }],
  voice: [{ startMs: 1000, endMs: 2000 }, { startMs: 3000, endMs: 4000 }],
  gazeProvenance: 'real', voiceProvenance: 'real', prerecorded: false,
  ...over,
})

const session = (over: Partial<TextGazeRecord['measures']> = {}): TextGazeRecord => ({
  contractVersion: CONTRACT_VERSION, textId: 't1', startedAt: '2026-11-28T00:00:00.000Z', readingMs: 5500,
  quality: { estimator: 'mediapipe', samplesPerSecond: 30, validSamplePct: 98, accuracyDeg: 2, correctLinePct: 95, lineChangesDetected: 1, lineChangesExpected: 1 },
  measures: {
    fixationCount: 20, meanFixationMs: 250, medianFixationMs: 240, forwardCount: 14, regressionCount: 2, returnSweepCount: 1,
    otherCount: 2, unassignedFixations: 5, dwellPerLineMs: [2600, 2100], ...over,
  },
})

describe('textResult', () => {
  it('uses the voice span as reading time and computes WCPM and eye-voice span', () => {
    const r = textResult({ trace: trace(), session: session(), sessionLineTimes: [2600, 2100] })
    expect(r.readingMs).toBe(3000)
    expect(r.wordCount).toBe(4)
    expect(r.lineCount).toBe(2)
    expect(r.wcpm).toBe(80)
    expect(r.errors).toBeNull()
    // Eyes reach line 2 at 1500, voice at 3000.
    expect(r.eyeVoiceSpanMs).toBe(1500)
    expect(r.lineTimesMs).toEqual([2600, 2100])
    expect(r.session?.textId).toBe('t1')
  })
  it('falls back to voice line times without a camera', () => {
    const r = textResult({ trace: trace({ gaze: null, gazeProvenance: null }), session: null, sessionLineTimes: null })
    expect(r.eyeVoiceSpanMs).toBeNull()
    expect(r.lineTimesMs).toEqual([2000, 1000])
    expect(r.session).toBeNull()
  })
  it('uses the session time for silent reading', () => {
    const r = textResult({ trace: trace({ voice: null, kind: 'silent', voiceProvenance: null }), session: session(), sessionLineTimes: [2600, 2100] })
    expect(r.readingMs).toBe(5500)
    expect(r.wcpm).toBeNull()
    expect(r.eyeVoiceSpanMs).toBeNull()
  })
})

describe('assignableLinePct and unassignable lines', () => {
  it('is the share of fixations put on a line', () => {
    expect(assignableLinePct(session(), 2)).toBe(75)
  })
  it('falls back to lines with dwell time when there are no fixations', () => {
    expect(assignableLinePct(session({ fixationCount: 0, unassignedFixations: 0, dwellPerLineMs: [100, 0] }), 2)).toBe(50)
    expect(assignableLinePct(session({ fixationCount: 0, unassignedFixations: 0, dwellPerLineMs: [0, 0] }), 2)).toBeNull()
    expect(assignableLinePct(null, 2)).toBeNull()
  })
  it('marks lines with no time', () => {
    expect(unassignableLines({ lineCount: 3, lineTimesMs: [100, null, 0] })).toEqual([1, 2])
  })
})

describe('pre-recorded session', () => {
  const p = buildPrerecorded()
  it('is synthetic, deterministic and well formed', () => {
    expect(isPrerecorded(p)).toBe(true)
    expect(p.provenance).toBe('simulado')
    expect(JSON.stringify(buildPrerecorded())).toBe(JSON.stringify(p))
    expect(p.texts).toHaveLength(3)
  })
  for (const [i, { trace: t, session: s }] of buildPrerecorded().texts.entries()) {
    it(`text ${i + 1} has ordered gaze and voice and a plausible eye-voice span`, () => {
      expect(t.prerecorded).toBe(true)
      const times = t.gaze!.map((g) => g.t)
      expect(times).toEqual([...times].sort((a, b) => a - b))
      for (let k = 1; k < t.voice!.length; k++) expect(t.voice![k].startMs).toBeGreaterThanOrEqual(t.voice![k - 1].endMs)
      const r = textResult({ trace: t, session: s, sessionLineTimes: s.measures.dwellPerLineMs })
      expect(r.eyeVoiceSpanMs).toBeGreaterThan(300)
      expect(r.eyeVoiceSpanMs).toBeLessThan(2000)
      expect(r.wcpm).toBeGreaterThan(20)
      expect(r.wcpm).toBeLessThan(120)
      // The real pipeline on the synthetic samples finds the line changes.
      expect(s.quality.lineChangesDetected).toBe(t.lines.length - 1)
    })
  }
  it('lays text out by characters', () => {
    const { layout, block } = syntheticLayout(['ab cd', 'ef'])
    expect(layout.words).toHaveLength(3)
    expect(layout.lines[0].right).toBeCloseTo(5 * 19.2)
    expect(block.height).toBeCloseTo(2 * 83.2)
  })
})

describe('mergeScreenResults', () => {
  const part = (over: Partial<ReadingTextResult> = {}): ReadingTextResult => ({
    textId: 't.tela-1', wordCount: 20, lineCount: 4, readingMs: 10_000, wcpm: 120, errors: null,
    eyeVoiceSpanMs: 800, lineTimesMs: [2000, 2500, 2500, 3000], session: session(), ...over,
  })

  it('adds up times, words and lines in reading order', () => {
    const r = mergeScreenResults('t', [part(), part({ wordCount: 10, lineCount: 3, readingMs: 6000, lineTimesMs: [2000, 2000, 2000] })])
    expect(r.textId).toBe('t')
    expect(r.screenCount).toBe(2)
    expect(r.wordCount).toBe(30)
    expect(r.lineCount).toBe(7)
    expect(r.readingMs).toBe(16_000)
    expect(r.lineTimesMs).toEqual([2000, 2500, 2500, 3000, 2000, 2000, 2000])
  })

  it('takes WCPM as all words over the summed voiced time, not the mean of the screens', () => {
    // 20 words at 120 wcpm is 10 s; 10 words at 60 wcpm is 10 s: 30 words in 20 s.
    const r = mergeScreenResults('t', [part({ wcpm: 120 }), part({ wordCount: 10, wcpm: 60 })])
    expect(r.wcpm).toBeCloseTo(90)
  })

  it('weights the eye-voice span by words', () => {
    const r = mergeScreenResults('t', [part({ eyeVoiceSpanMs: 600 }), part({ wordCount: 60, eyeVoiceSpanMs: 1000 })])
    expect(r.eyeVoiceSpanMs).toBe(900)
  })

  it('gives no WCPM, span or gaze session when one screen lacks it', () => {
    const r = mergeScreenResults('t', [part(), part({ wcpm: null, eyeVoiceSpanMs: null, session: null })])
    expect(r.wcpm).toBeNull()
    expect(r.eyeVoiceSpanMs).toBeNull()
    expect(r.session).toBeNull()
  })

  it('joins the gaze sessions: counts and dwell add up, the median fixation is dropped', () => {
    const r = mergeScreenResults('t', [part(), part({ session: session({ fixationCount: 10, meanFixationMs: 400, dwellPerLineMs: [900] }) })])
    const m = r.session!.measures
    expect(r.session!.textId).toBe('t')
    expect(m.fixationCount).toBe(30)
    expect(m.meanFixationMs).toBeCloseTo(300)
    expect(m.medianFixationMs).toBeNull()
    expect(m.dwellPerLineMs).toEqual([2600, 2100, 900])
    expect(r.session!.quality.lineChangesExpected).toBe(2)
  })

  it('returns a single screen as it is, under the text id', () => {
    const r = mergeScreenResults('t', [part()])
    expect(r.textId).toBe('t')
    expect(r.wcpm).toBe(120)
    expect(r.screenCount).toBe(1)
  })
})
