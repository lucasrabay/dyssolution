import { describe, expect, it } from 'vitest'
import { DEFAULT_PIPELINE, QUALITY_LIMITS } from '../config.ts'
import type { ReadingText } from '../contract.ts'
import type { ScreenGeometry } from '../types.ts'
import { analyzeRecording } from './pipeline.ts'
import { gazeResult, wordCount, wordsPerMinute } from './record.ts'
import { makeGridLayout, mulberry32, planReadingScanpath, sampleScanpath } from './synthetic.ts'

const G: ScreenGeometry = { screenWidthCm: 34, screenWidthPx: 1440, distanceCm: 60 }
const GRID = { wordsPerLine: 7, left: 200, top: 150, wordWidth: 90, wordGap: 25, linePitch: 66 }
const LAYOUT = makeGridLayout({ nLines: 6, ...GRID })
const OK = { checkPassed: true, accuracyDeg: 1.8 }

/** A simulated reader going through LAYOUT once, analysed against `lines`. */
function analyse(hz: number, lines = LAYOUT.lines) {
  const rng = mulberry32(7)
  const plan = planReadingScanpath(LAYOUT, rng, { t0: 500, fixationMs: [180, 320], saccadeMs: 30, returnSweepMs: 50, regressionProb: 0.15 })
  const samples = sampleScanpath(plan.fixations, rng, { hz, noisePx: 6, timeJitterMs: 2 })
  return { plan, analysis: analyzeRecording(samples, lines, G, DEFAULT_PIPELINE) }
}

describe('wordCount and wordsPerMinute', () => {
  const text: ReadingText = { id: 't', language: 'pt-BR', origin: 'authored', lines: ['O gato Miro mora', '  na casa  azul. ', ''] }

  it('counts the words between spaces, whatever the spacing', () => {
    expect(wordCount(text)).toBe(7)
  })

  it('gives words per minute, and zero for no time', () => {
    expect(wordsPerMinute(70, 30_000)).toBe(140)
    expect(wordsPerMinute(70, 0)).toBe(0)
  })
})

describe('gazeResult', () => {
  it('gives the measures of a reading that is within every limit', () => {
    const { plan, analysis } = analyse(30)
    const { gaze, gazeQuality } = gazeResult(analysis, OK)

    expect(gazeQuality.samplesPerSecond).toBeGreaterThan(28)
    expect(gazeQuality.accuracyDeg).toBe(1.8)
    expect(gazeQuality.lineChangesDetected).toBe(5)
    expect(gazeQuality.lineChangesExpected).toBe(5)

    if (gaze.status !== 'measured') throw new Error(`not measurable: ${gaze.reasons.join(', ')}`)
    const m = gaze.measures
    expect(m.fixationCount).toBeGreaterThanOrEqual(QUALITY_LIMITS.minFixationsPerLine * 6)
    expect(m.lineDwellMs).toHaveLength(6)
    // One fixation of 180 to 320 ms per word, seven words per line.
    for (const ms of m.lineDwellMs) {
      expect(ms).toBeGreaterThan(7 * 180 * 0.7)
      expect(ms).toBeLessThan(10 * 320)
    }
    expect(m.meanFixationMs).toBeGreaterThan(150)
    expect(m.meanFixationMs).toBeLessThan(450)
    expect(m.meanLineStartFixationMs).toBeGreaterThan(100)
    expect(m.meanLineStartFixationMs).toBeLessThan(700)
    expect(Math.abs(m.regressionCount - plan.regressions)).toBeLessThanOrEqual(2)
  })

  it('gives no measures when the dot check failed, however good the reading looks', () => {
    const { gaze, gazeQuality } = gazeResult(analyse(30).analysis, { checkPassed: false, accuracyDeg: null })
    expect(gaze).toEqual({ status: 'not-measurable', reasons: ['check-failed'] })
    expect(gazeQuality.lineChangesDetected).toBe(5)
  })

  it('refuses a reading from a laptop that is too slow', () => {
    const { gaze, gazeQuality } = gazeResult(analyse(12).analysis, OK)
    expect(gazeQuality.samplesPerSecond).toBeLessThan(QUALITY_LIMITS.minSamplesPerSecond)
    expect(gaze.status).toBe('not-measurable')
    if (gaze.status === 'not-measurable') expect(gaze.reasons).toContain('low-sample-rate')
  })

  it('refuses a reading with too few fixations for its lines', () => {
    const { gaze } = gazeResult(analyse(30).analysis, OK, { ...QUALITY_LIMITS, minFixationsPerLine: 40 })
    expect(gaze).toEqual({ status: 'not-measurable', reasons: ['too-few-fixations'] })
  })

  it('refuses a reading whose line changes are not the number the text has', () => {
    // The reader went through six lines; the text is said to have seven.
    const seven = makeGridLayout({ nLines: 7, ...GRID })
    const { gaze, gazeQuality } = gazeResult(analyse(30, seven.lines).analysis, OK)
    expect(gazeQuality.lineChangesDetected).toBe(5)
    expect(gazeQuality.lineChangesExpected).toBe(6)
    expect(gaze).toEqual({ status: 'not-measurable', reasons: ['line-count-mismatch'] })
  })

  it('reports no time, not zero, for a line that got no fixation', () => {
    const { analysis } = analyse(30)
    const without2 = { ...analysis, fixations: analysis.fixations.filter((f) => f.line !== 2) }
    const { gaze } = gazeResult(without2, OK)
    if (gaze.status !== 'measured') throw new Error('expected measures')
    expect(gaze.measures.lineDwellMs[2]).toBeNull()
    expect(gaze.measures.lineDwellMs.filter((ms) => ms !== null)).toHaveLength(5)
  })
})
