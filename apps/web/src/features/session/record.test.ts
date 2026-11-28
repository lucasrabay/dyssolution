import { CONTRACT_VERSION, type ReadingText, type ScreenGeometry } from '@dyssolution/gaze'
import { makeGridLayout, mulberry32, planReadingScanpath, sampleScanpath } from '@dyssolution/gaze/testing'
import { describe, expect, it } from 'vitest'
import { assembleSessionRecord, NO_CHECK, readingRecord, type RecordedGaze } from './record.ts'

const G: ScreenGeometry = { screenWidthCm: 30, screenWidthPx: 1440, distanceCm: 60 }
// Four lines of six words; the text has the same shape as the layout.
const LAYOUT = makeGridLayout({ nLines: 4, wordsPerLine: 6, left: 0, top: 0, wordWidth: 90, wordGap: 25, linePitch: 100 })
const TEXT: ReadingText = {
  id: 't',
  language: 'pt-BR',
  origin: 'authored',
  lines: Array.from({ length: 4 }, () => 'um dois tres quatro cinco seis'),
}

/** The text appeared at 10 s on the page's clock. */
const START = 10_000

/** A simulated reader going through LAYOUT once from START, sampled at `hz`. */
function reading(hz = 30): { gaze: RecordedGaze; endT: number } {
  const rng = mulberry32(5)
  const plan = planReadingScanpath(LAYOUT, rng, { t0: START + 200, fixationMs: [200, 320], saccadeMs: 30, returnSweepMs: 50, regressionProb: 0.1 })
  const samples = sampleScanpath(plan.fixations, rng, { hz, noisePx: 6, timeJitterMs: 2 })
  const endT = plan.fixations[plan.fixations.length - 1].tEnd + 300
  return { gaze: { samples, layout: LAYOUT, geometry: G, accuracyDeg: 1.9, checkPassed: true }, endT }
}

describe('readingRecord', () => {
  it('gives the clock, the words and the gaze measures of a reading within every limit', () => {
    const { gaze, endT } = reading()
    const r = readingRecord({ text: TEXT, mode: 'silent', startT: START, endT, gaze })
    expect(r.textId).toBe('t')
    expect(r.mode).toBe('silent')
    expect(r.wordCount).toBe(24)
    expect(r.readingMs).toBe(Math.round(endT - START))
    expect(r.wordsPerMinute).toBeCloseTo((24 * 60_000) / r.readingMs, 6)
    expect(r.voice).toBeNull()
    expect(r.gazeQuality).toMatchObject({ accuracyDeg: 1.9, lineChangesDetected: 3, lineChangesExpected: 3 })
    if (r.gaze.status !== 'measured') throw new Error(`not measurable: ${r.gaze.reasons.join(', ')}`)
    expect(r.gaze.measures.lineDwellMs).toHaveLength(4)
    expect(r.gaze.measures.lineDwellMs.every((ms) => ms !== null && ms > 0)).toBe(true)
  })

  it('says the check failed, and makes nothing up, when no estimator was recording', () => {
    const r = readingRecord({ text: TEXT, mode: 'silent', startT: START, endT: START + 20_000, gaze: null })
    expect(r.gaze).toEqual({ status: 'not-measurable', reasons: ['check-failed'] })
    expect(r.gazeQuality).toEqual({ samplesPerSecond: 0, validSamplePct: 0, accuracyDeg: null, lineChangesDetected: 0, lineChangesExpected: 3 })
    // The clock ran all the same.
    expect(r.readingMs).toBe(20_000)
    expect(r.wordsPerMinute).toBe(72)
  })

  it('refuses the gaze of a laptop that is too slow, and keeps the clock', () => {
    const { gaze, endT } = reading(12)
    const r = readingRecord({ text: TEXT, mode: 'silent', startT: START, endT, gaze })
    expect(r.gaze.status).toBe('not-measurable')
    if (r.gaze.status === 'not-measurable') expect(r.gaze.reasons).toContain('low-sample-rate')
    expect(r.readingMs).toBeGreaterThan(0)
  })

  it('ignores gaze from before the text appeared and from after the reading ended', () => {
    const { gaze, endT } = reading()
    // Frames from before the start, far to the right, and a wander to the left afterwards:
    // counted in, they would look like two more line changes.
    const before = Array.from({ length: 20 }, (_, i) => ({ t: START - 700 + i * 33, x: 600, y: 50 }))
    const after = Array.from({ length: 30 }, (_, i) => ({ t: endT + 50 + i * 33, x: 10, y: 350 }))
    const r = readingRecord({ text: TEXT, mode: 'silent', startT: START, endT, gaze: { ...gaze, samples: [...before, ...gaze.samples, ...after] } })
    expect(r.gazeQuality.lineChangesDetected).toBe(3)
    expect(r.gaze.status).toBe('measured')
  })

  it('still measures a reading whose reader looked away just before the key press', () => {
    const { gaze, endT } = reading()
    const away = Array.from({ length: 40 }, (_, i) => ({ t: endT - 250 + i * 33, x: 20, y: 380 }))
    const r = readingRecord({ text: TEXT, mode: 'silent', startT: START, endT: endT + 1100, gaze: { ...gaze, samples: [...gaze.samples, ...away] } })
    expect(r.gazeQuality.lineChangesDetected).toBe(3)
    expect(r.gaze.status).toBe('measured')
  })

  /** No dot before the screen: the eyes rest at the end of the screen before (far right), then reach the first word. */
  function continuedScreen(arriveMs: number, fixationMs: [number, number], seed: number) {
    const rng = mulberry32(seed)
    const plan = planReadingScanpath(LAYOUT, rng, { t0: START + arriveMs, fixationMs, saccadeMs: 30, returnSweepMs: 50, regressionProb: 0.1 })
    const arriving = Array.from({ length: Math.floor((arriveMs - 10) / 33) }, (_, i) => ({ t: START + 10 + i * 33, x: 650, y: 350 }))
    const samples = [...arriving, ...sampleScanpath(plan.fixations, rng, { hz: 30, noisePx: 6, timeJitterMs: 2 })]
    const endT = plan.fixations[plan.fixations.length - 1].tEnd + 300
    const gaze: RecordedGaze = { samples, layout: LAYOUT, geometry: G, accuracyDeg: 1.9, checkPassed: true }
    return readingRecord({ text: TEXT, mode: 'silent', startT: START, endT, gaze })
  }

  it('measures a screen that continues a text when the eyes arrive late from the screen before', () => {
    const r = continuedScreen(800, [200, 320], 5)
    expect(r.gazeQuality.lineChangesDetected).toBe(3)
    expect(r.gaze.status).toBe('measured')
  })

  it('measures a screen that continues a text read fast, its first line done within a second', () => {
    // An adult reading in silence: 130-220 ms a word.
    for (const seed of [1, 2, 3, 4, 5]) {
      const r = continuedScreen(250, [130, 220], seed)
      expect(r.gazeQuality.lineChangesDetected, `seed ${seed}`).toBe(3)
      expect(r.gaze.status, `seed ${seed}`).toBe('measured')
    }
  })

  describe('aloud', () => {
    // The detector has been listening since 4 s before the text appeared.
    const T0 = START - 4000
    const source = (segments: { startMs: number; endMs: number }[]) => ({ t0: T0, segments: () => segments })

    it('has no voice without a microphone', () => {
      const r = readingRecord({ text: TEXT, mode: 'aloud', startT: START, endT: START + 20_000, gaze: null })
      expect(r.voice).toEqual({ status: 'not-measurable', reasons: ['no-microphone'] })
      const explicit = readingRecord({ text: TEXT, mode: 'aloud', startT: START, endT: START + 20_000, gaze: null, voice: null })
      expect(explicit.voice).toEqual({ status: 'not-measurable', reasons: ['no-microphone'] })
    })

    it('times the speech heard while the text was on screen', () => {
      // On the detector's clock the text is on screen from 4000 to 24000.
      const r = readingRecord({
        text: TEXT, mode: 'aloud', startT: START, endT: START + 20_000, gaze: null,
        voice: source([{ startMs: 1000, endMs: 2500 }, { startMs: 5000, endMs: 12_000 }, { startMs: 13_000, endMs: 21_000 }]),
      })
      // "Ready?" before the text is not part of it: speech runs from 5000 to 21000.
      expect(r.voice).toEqual({ status: 'measured', measures: { speechMs: 16_000, wordsPerMinute: 90 } })
    })

    it('has no voice when nothing was said while the text was on screen', () => {
      const r = readingRecord({
        text: TEXT, mode: 'aloud', startT: START, endT: START + 20_000, gaze: null,
        voice: source([{ startMs: 1000, endMs: 3000 }, { startMs: 9000, endMs: 9300 }]),
      })
      expect(r.voice).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
    })
  })
})

describe('assembleSessionRecord', () => {
  it('builds the contract record, with null where the screen was not measured', () => {
    const one = readingRecord({ text: TEXT, mode: 'silent', startT: 0, endT: 5000, gaze: null })
    const readings = [one]
    const record = assembleSessionRecord({
      startedAt: '2026-11-28T12:00:00.000Z',
      screen: { widthCm: null, distanceCm: 58 },
      check: NO_CHECK,
      readings,
    })
    expect(record).toEqual({
      contractVersion: CONTRACT_VERSION,
      startedAt: '2026-11-28T12:00:00.000Z',
      screen: { widthCm: null, distanceCm: 58 },
      check: { estimator: null, correctLinePct: null, passed: false },
      readings: [one],
    })
    // A copy: adding a reading later does not change a record already handed over.
    readings.push(one)
    expect(record.readings).toHaveLength(1)
    expect(JSON.parse(JSON.stringify(record))).toEqual(record)
  })
})
