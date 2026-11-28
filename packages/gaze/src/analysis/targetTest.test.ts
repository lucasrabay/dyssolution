import { describe, expect, it } from 'vitest'
import { DEFAULT_PIPELINE } from '../config.ts'
import { buildTargetSteps } from '../stimuli/targetPath.ts'
import type { GazeSample, ScreenGeometry } from '../types.ts'
import { analyzeRecording } from './pipeline.ts'
import { gaussian, makeGridLayout, mulberry32 } from './synthetic.ts'
import { analyzeTargetTest, estimateLagMs, targetAt } from './targetTest.ts'

const G: ScreenGeometry = { screenWidthCm: 34, screenWidthPx: 1440, distanceCm: 60 }
const LAYOUT = makeGridLayout({ nLines: 6, wordsPerLine: 7, left: 200, top: 150, wordWidth: 90, wordGap: 25, linePitch: 66 })
const STEPS = buildTargetSteps(LAYOUT, { t0: 1000, pauseMs: 250, lineStartExtraMs: 150 })
const LAG_OPTIONS = { maxLagMs: 600, stepMs: 10 }

/** How a tracker distorts the true gaze position (and when: `t` is the sample time). */
type Warp = (x: number, y: number, t: number) => [number, number]

/** An eye that follows the dot `lagMs` late, seen through a noisy 30 Hz tracker. */
function follow(lagMs: number, noisePx: number, seed: number, dy = 0, warp: Warp = (x, y) => [x, y]): GazeSample[] {
  const rng = mulberry32(seed)
  const samples: GazeSample[] = []
  const end = STEPS[STEPS.length - 1].tOff + lagMs
  for (let t = STEPS[0].tOn; t <= end; t += 1000 / 30) {
    const step = targetAt(STEPS, t - lagMs) ?? STEPS[0]
    const [x, y] = warp(step.x, step.y + dy, t)
    samples.push({ t, x: x + noisePx * gaussian(rng), y: y + noisePx * gaussian(rng) })
  }
  return samples
}

function run(samples: GazeSample[]) {
  const analysis = analyzeRecording(samples, LAYOUT.lines, G, DEFAULT_PIPELINE)
  return analyzeTargetTest(analysis, STEPS, LAYOUT.lines, G, LAG_OPTIONS)
}

describe('buildTargetSteps / targetAt', () => {
  it('visits every word once, in reading order, without gaps in time', () => {
    expect(STEPS).toHaveLength(42)
    expect(STEPS.map((s) => s.word)).toEqual(LAYOUT.words.map((w) => w.index))
    for (let i = 1; i < STEPS.length; i++) expect(STEPS[i].tOn).toBe(STEPS[i - 1].tOff)
    expect(STEPS[0].tOff - STEPS[0].tOn).toBe(400) // first word of a line gets the extra pause
    expect(STEPS[1].tOff - STEPS[1].tOn).toBe(250)
    expect(STEPS[7]).toMatchObject({ line: 1, x: STEPS[0].x }) // return sweep to the start of line 2
  })

  it('finds the step shown at a given time', () => {
    expect(targetAt(STEPS, 999)).toBeNull()
    expect(targetAt(STEPS, 1000)).toBe(STEPS[0])
    expect(targetAt(STEPS, 1399.9)).toBe(STEPS[0])
    expect(targetAt(STEPS, 1400)).toBe(STEPS[1])
    expect(targetAt(STEPS, STEPS[41].tOff)).toBeNull()
  })
})

describe('estimateLagMs', () => {
  it('recovers the delay between target and gaze', () => {
    for (const lag of [0, 120, 180, 300]) {
      const points = follow(lag, 4, 5).map((s) => ({ t: s.t, x: s.x as number }))
      expect(Math.abs((estimateLagMs(points, STEPS, LAG_OPTIONS) as number) - lag)).toBeLessThanOrEqual(20)
    }
  })

  it('returns null with too little data', () => {
    expect(estimateLagMs([{ t: 1100, x: 5 }], STEPS, LAG_OPTIONS)).toBeNull()
    expect(estimateLagMs([], [], LAG_OPTIONS)).toBeNull()
  })
})

describe('analyzeTargetTest', () => {
  it('scores an accurate tracker as on the correct line', () => {
    const r = run(follow(180, 5, 21))
    expect(Math.abs((r.lagMs as number) - 180)).toBeLessThanOrEqual(50) // smoothing adds a little lag
    expect(r.nScored).toBeGreaterThan(30)
    expect(r.correctLinePct as number).toBeGreaterThanOrEqual(98)
    expect(r.sampleCorrectLinePct as number).toBeGreaterThanOrEqual(98)
    expect(r.horizErrMedianPx as number).toBeLessThan(15)
    expect(Math.abs(r.vertErrMeanPx as number)).toBeLessThan(5)
    expect(r.vertErrAbsMeanLines as number).toBeLessThan(0.1)
    expect(r.perLineCorrectPct).toHaveLength(6)
    expect(r.perLineCorrectPct.every((p) => p !== null && p >= 90)).toBe(true)
  })

  it('scores an accurate tracker as on the correct line by counting sweeps too', () => {
    const r = run(follow(180, 5, 21))
    expect(r.lineChangesExpected).toBe(5)
    expect(r.lineChangesDetected).toBe(5)
    expect(r.lineChangesFound).toBe(5)
    expect(r.lineChangesFalse).toBe(0)
    expect(r.sweepCorrectLinePct as number).toBeGreaterThanOrEqual(98)
    expect(r.sweepSampleCorrectLinePct as number).toBeGreaterThanOrEqual(93) // a few samples around each line change
    expect(r.sweepPerLineCorrectPct).toHaveLength(6)
    expect(r.sweepPerLineCorrectPct.every((p) => p !== null && p >= 90)).toBe(true)
  })

  it('exposes a vertical offset of one line as wrong-line assignment', () => {
    const r = run(follow(180, 5, 22, 66))
    // Only the last line still wins: its shifted gaze has no line below to fall on.
    expect(r.correctLinePct as number).toBeLessThan(25)
    expect(r.vertErrMeanPx as number).toBeGreaterThan(60)
    expect(r.vertErrMeanPx as number).toBeLessThan(72)
    expect(r.vertErrAbsMeanLines as number).toBeCloseTo(1, 1)
    expect(r.horizErrMedianPx as number).toBeLessThan(15) // horizontal accuracy is unaffected
    // Counting sweeps does not look at height, so it is unaffected as well.
    expect(r.sweepCorrectLinePct as number).toBeGreaterThanOrEqual(98)
  })

  it('keeps the right line by counting sweeps when gaze height follows the target only half way', () => {
    // What a real session showed: the estimate moved down half as far as the dot.
    const top = LAYOUT.lines[0].centerY
    const r = run(follow(180, 5, 25, 0, (x, y) => [x, top + 0.5 * (y - top) - 20]))
    expect(r.correctLinePct as number).toBeLessThan(40)
    expect(r.lineChangesFound).toBe(5)
    expect(r.lineChangesFalse).toBe(0)
    expect(r.sweepCorrectLinePct as number).toBeGreaterThanOrEqual(98)
  })

  it('fails by counting sweeps when the tracker barely sees horizontal movement', () => {
    // Gaze x moves a fifth as far as the target: no leftward movement is large enough.
    const mid = (LAYOUT.lines[0].left + LAYOUT.lines[0].right) / 2
    const r = run(follow(180, 5, 26, 0, (x, y) => [mid + 0.2 * (x - mid), y]))
    expect(r.lineChangesDetected).toBe(0)
    expect(r.lineChangesFound).toBe(0)
    expect(r.sweepCorrectLinePct as number).toBeLessThan(25) // only the first line is right
    expect(r.correctLinePct as number).toBeGreaterThanOrEqual(98) // height is fine here
  })

  it('shows a false sweep as wrong lines from there on', () => {
    // While the eye is on the fourth word of the second line, the estimate jumps
    // 590 px to the left for 300 ms: a glitch that looks like a return sweep,
    // 900 ms before the real one.
    const tJump = STEPS[10].tOn + 180 + 100
    const r = run(follow(180, 5, 27, 0, (x, y, t) => [t >= tJump && t < tJump + 300 ? 0 : x, y]))
    expect(r.lineChangesFound).toBe(5)
    expect(r.lineChangesFalse).toBe(1)
    expect(r.sweepCorrectLinePct as number).toBeLessThan(50)
    expect(r.sweepPerLineCorrectPct[0]).toBe(100)
  })

  it('degrades as noise approaches the line spacing', () => {
    const clean = run(follow(180, 5, 23))
    const noisy = run(follow(180, 45, 23)) // about 1 degree of noise, line spacing 1.5 degrees
    expect(noisy.sampleCorrectLinePct as number).toBeLessThan((clean.sampleCorrectLinePct as number) - 10)
  })

  it('returns nulls when the tracker produced nothing', () => {
    const empty: GazeSample[] = follow(180, 5, 24).map((s) => ({ t: s.t, x: null, y: null }))
    const r = run(empty)
    expect(r.lagMs).toBeNull()
    expect(r.nFixations).toBe(0)
    expect(r.correctLinePct).toBeNull()
    expect(r.sweepCorrectLinePct).toBeNull()
    expect(r.sweepSampleCorrectLinePct).toBeNull()
    expect(r.lineChangesExpected).toBe(5)
    expect(r.lineChangesDetected).toBe(0)
    expect(r.lineChangesFound).toBe(0)
    expect(r.horizErrMedianPx).toBeNull()
    expect(r.vertErrAbsMeanLines).toBeNull()
  })
})
