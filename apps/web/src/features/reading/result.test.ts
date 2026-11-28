import { describe, expect, it } from 'vitest'
import type { GazeMeasures, ReadingRecord } from '@dyssolution/gaze'
import type { ReadingTextResult } from '../assessment/types.ts'
import { assignableLinePct, mergeReadings, mergeScreenResults, textResult, unassignableLines } from './result.ts'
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

/** The session's record of a reading whose gaze was measured (session contract v1). */
const session = (over: Partial<GazeMeasures> = {}): ReadingRecord => ({
  textId: 't1', mode: 'aloud', wordCount: 4, readingMs: 5500, wordsPerMinute: 44,
  gaze: {
    status: 'measured',
    measures: { fixationCount: 20, meanFixationMs: 250, lineDwellMs: [2600, 2100], meanLineStartFixationMs: 300, regressionCount: 2, ...over },
  },
  gazeQuality: { samplesPerSecond: 30, validSamplePct: 98, accuracyDeg: 2, lineChangesDetected: 1, lineChangesExpected: 1 },
  voice: { status: 'measured', measures: { speechMs: 3000, wordsPerMinute: 80 } },
})

/** The same reading with a gaze that could not be measured: reasons, no numbers. */
const unmeasured = (): ReadingRecord => ({
  ...session(),
  gaze: { status: 'not-measurable', reasons: ['line-count-mismatch'] },
  gazeQuality: { samplesPerSecond: 30, validSamplePct: 98, accuracyDeg: 2, lineChangesDetected: 3, lineChangesExpected: 1 },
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
  it('is the share of lines the gaze put a time on', () => {
    expect(assignableLinePct([{ session: session(), lineCount: 2 }])).toBe(100)
    expect(assignableLinePct([{ session: session({ lineDwellMs: [2600, null] }), lineCount: 2 }])).toBe(50)
    expect(assignableLinePct([{ session: session({ lineDwellMs: [2600, null, 900, 0] }), lineCount: 4 }])).toBe(50)
  })
  it('is zero when the gaze could not be measured, and unknown without a session', () => {
    expect(assignableLinePct([{ session: unmeasured(), lineCount: 2 }])).toBe(0)
    expect(assignableLinePct([{ session: null, lineCount: 2 }])).toBeNull()
    expect(assignableLinePct([])).toBeNull()
  })
  it('counts the lines of the screens that were measured when another screen was not', () => {
    // A text over nine screens of four lines; two screens were off by one line
    // change. The joined text has no gaze result, but 28 of its 36 lines were timed.
    const four = { lineDwellMs: [1500, 1400, 1600, 1300] }
    const screens = Array.from({ length: 9 }, (_, i) => ({ session: i === 0 || i === 6 ? unmeasured() : session(four), lineCount: 4 }))
    expect(mergeReadings('t', screens.map((s) => s.session)).gaze.status).toBe('not-measurable')
    expect(assignableLinePct(screens)).toBe(78)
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
      // The simulated reading passes the same limits a real one is held to.
      if (s.gaze.status !== 'measured') throw new Error(`not measurable: ${s.gaze.reasons.join(', ')}`)
      const r = textResult({ trace: t, session: s, sessionLineTimes: s.gaze.measures.lineDwellMs })
      expect(r.eyeVoiceSpanMs).toBeGreaterThan(300)
      expect(r.eyeVoiceSpanMs).toBeLessThan(2000)
      expect(r.wcpm).toBeGreaterThan(20)
      expect(r.wcpm).toBeLessThan(120)
      // The real pipeline on the synthetic samples finds the line changes.
      expect(s.gazeQuality.lineChangesDetected).toBe(t.lines.length - 1)
      expect(s.voice?.status).toBe('measured')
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

  it('joins the session records: the clock, counts and time per line add up', () => {
    const r = mergeScreenResults('t', [part(), part({ session: session({ fixationCount: 10, meanFixationMs: 400, lineDwellMs: [900] }) })])
    const s = r.session!
    expect(s.textId).toBe('t')
    expect(s.wordCount).toBe(8)
    expect(s.readingMs).toBe(11_000)
    expect(s.gazeQuality.lineChangesExpected).toBe(2)
    if (s.gaze.status !== 'measured') throw new Error('expected measures')
    expect(s.gaze.measures.fixationCount).toBe(30)
    expect(s.gaze.measures.meanFixationMs).toBeCloseTo(300)
    expect(s.gaze.measures.lineDwellMs).toEqual([2600, 2100, 900])
    // Voice: 8 words over the 6 s spoken on the two screens.
    expect(s.voice).toEqual({ status: 'measured', measures: { speechMs: 6000, wordsPerMinute: 80 } })
  })

  it('gives a text no gaze numbers as soon as one of its screens could not be measured', () => {
    const merged = mergeReadings('t', [session(), unmeasured()])
    expect(merged.gaze).toEqual({ status: 'not-measurable', reasons: ['line-count-mismatch'] })
    // What is known whatever the gaze did is still there.
    expect(merged.readingMs).toBe(11_000)
    expect(merged.gazeQuality.lineChangesDetected).toBe(4)
    expect(merged.voice?.status).toBe('measured')
  })

  it('reports a silent text as silent, and a text with a screen without voice as without voice', () => {
    const silent = { ...session(), mode: 'silent' as const, voice: null }
    expect(mergeReadings('t', [silent, silent]).voice).toBeNull()
    const noMic = { ...session(), voice: { status: 'not-measurable' as const, reasons: ['no-microphone' as const] } }
    expect(mergeReadings('t', [session(), noMic]).voice).toEqual({ status: 'not-measurable', reasons: ['no-microphone'] })
  })

  it('returns a single screen as it is, under the text id', () => {
    const r = mergeScreenResults('t', [part()])
    expect(r.textId).toBe('t')
    expect(r.wcpm).toBe(120)
    expect(r.screenCount).toBe(1)
  })
})
