// End-to-end check of the analysis on a synthetic reading scanpath with known
// fixations, regressions and return sweeps, sampled at 30 Hz with noise.

import { describe, expect, it } from 'vitest'
import { DEFAULT_PIPELINE, type PipelineParams } from '../config.ts'
import type { Fixation, GazeSample, ScreenGeometry } from '../types.ts'
import { analyzeRecording, processSamples } from './pipeline.ts'
import { makeGridLayout, mulberry32, planReadingScanpath, sampleScanpath, type PlannedFixation } from './synthetic.ts'

const G: ScreenGeometry = { screenWidthCm: 34, screenWidthPx: 1440, distanceCm: 60 }
// 6 lines of 7 words; word centres 115 px apart, lines 66 px apart (30 px font x 2.2).
const LAYOUT = makeGridLayout({ nLines: 6, wordsPerLine: 7, left: 200, top: 150, wordWidth: 90, wordGap: 25, linePitch: 66 })

const BY_SWEEPS: PipelineParams = { ...DEFAULT_PIPELINE, lineAssignment: 'sweeps' }
const BY_HEIGHT: PipelineParams = { ...DEFAULT_PIPELINE, lineAssignment: 'height' }

/** How a tracker distorts the true gaze position. */
type Warp = (x: number, y: number) => [number, number]

function simulate(seed: number, noisePx: number, params: PipelineParams = DEFAULT_PIPELINE, warp?: Warp) {
  const rng = mulberry32(seed)
  const plan = planReadingScanpath(LAYOUT, rng, {
    t0: 500,
    fixationMs: [180, 320],
    saccadeMs: 30,
    returnSweepMs: 50,
    regressionProb: 0.15,
  })
  let samples = sampleScanpath(plan.fixations, rng, { hz: 30, noisePx, timeJitterMs: 2 })
  if (warp) {
    samples = samples.map((s) => {
      const [x, y] = warp(s.x as number, s.y as number)
      return { t: s.t, x, y }
    })
  }
  return { plan, samples, analysis: analyzeRecording(samples, LAYOUT.lines, G, params) }
}

/** Pair each planned fixation with the detected one that overlaps it most in time. */
function match(planned: readonly PlannedFixation[], detected: readonly Fixation[]) {
  return planned.map((p) => {
    let best: Fixation | null = null
    let bestOverlap = 0
    for (const d of detected) {
      const overlap = Math.min(p.tEnd, d.tEnd) - Math.max(p.tStart, d.tStart)
      if (overlap > bestOverlap) {
        bestOverlap = overlap
        best = d
      }
    }
    return { planned: p, detected: best, overlap: bestOverlap }
  })
}

describe.each([
  ['counting return sweeps', BY_SWEEPS],
  ['gaze height', BY_HEIGHT],
])('synthetic reading scanpath, 30 Hz, 6 px noise, lines by %s', (_name, params) => {
  const { plan, samples, analysis } = simulate(42, 6, params)
  const pairs = match(plan.fixations, analysis.fixations)

  it('contains what the test expects to recover', () => {
    expect(plan.fixations.length).toBeGreaterThan(42) // 42 words plus regressions
    expect(plan.regressions).toBeGreaterThanOrEqual(3)
    expect(plan.returnSweeps).toBe(5)
    expect(analysis.sampling.hz as number).toBeGreaterThan(29)
    expect(analysis.sampling.hz as number).toBeLessThan(31)
  })

  it('recovers every planned fixation, one to one', () => {
    expect(analysis.fixations).toHaveLength(plan.fixations.length)
    for (const pair of pairs) {
      expect(pair.detected).not.toBeNull()
      expect(pair.overlap).toBeGreaterThan(0.6 * (pair.planned.tEnd - pair.planned.tStart))
    }
    expect(new Set(pairs.map((p) => p.detected!.index)).size).toBe(plan.fixations.length)
  })

  it('places fixations within 12 px of the true position', () => {
    for (const { planned, detected } of pairs) {
      expect(Math.hypot(detected!.x - planned.x, detected!.y - planned.y)).toBeLessThan(12)
    }
  })

  it('measures fixation durations to within a few frames', () => {
    // 30 Hz quantises time to 33 ms; the worst case is under three frames.
    const errors = pairs.map(({ planned, detected }) => Math.abs(detected!.duration - (planned.tEnd - planned.tStart)))
    expect(Math.max(...errors)).toBeLessThan(90)
    expect(errors.reduce((a, b) => a + b, 0) / errors.length).toBeLessThan(40)
  })

  it('assigns every fixation to its true line', () => {
    for (const { planned, detected } of pairs) expect(detected!.line).toBe(planned.line)
  })

  it('reports the line of every fixation under both assignments', () => {
    expect(analysis.lineAssignment).toBe(params.lineAssignment)
    expect(analysis.linesBySweeps).toHaveLength(analysis.fixations.length)
    expect(analysis.linesByHeight).toHaveLength(analysis.fixations.length)
    // On an accurate tracker the two agree, and `line` is the one in use.
    expect(analysis.linesBySweeps).toEqual(analysis.linesByHeight)
    expect(analysis.fixations.map((f) => f.line)).toEqual(analysis.linesBySweeps)
  })

  it('finds every line change in the horizontal signal', () => {
    expect(analysis.lineChangesExpected).toBe(5)
    expect(analysis.sweeps).toHaveLength(plan.returnSweeps)
    expect(analysis.sweepMinDropPx).toBeCloseTo(DEFAULT_PIPELINE.sweep.minDropFraction * 780, 6) // lines are 780 px wide
    expect(DEFAULT_PIPELINE.sweep.minDropFraction).toBe(0.45)
  })

  it('counts regressions and return sweeps exactly', () => {
    expect(analysis.metrics.regressionCount).toBe(plan.regressions)
    expect(analysis.metrics.returnSweepCount).toBe(plan.returnSweeps)
    expect(analysis.metrics.otherCount).toBe(0)
    expect(analysis.metrics.forwardCount).toBe(plan.fixations.length - 1 - plan.regressions - plan.returnSweeps)
  })

  it('reports dwell time per line close to the planned reading time', () => {
    LAYOUT.lines.forEach((line) => {
      const truth = plan.fixations.filter((f) => f.line === line.index).reduce((acc, f) => acc + (f.tEnd - f.tStart), 0)
      expect(Math.abs(analysis.metrics.dwellPerLineMs[line.index] - truth)).toBeLessThan(0.15 * truth)
    })
  })

  it('keeps the raw samples and adds a smoothed copy', () => {
    expect(analysis.samples).toHaveLength(samples.length)
    analysis.samples.forEach((s, i) => {
      expect(s.x).toBe(samples[i].x)
      expect(s.xs).not.toBeNull()
    })
  })
})

describe('robustness to seeds and noise', () => {
  it('recovers the scanpath structure for other random seeds, under either assignment', () => {
    for (const params of [BY_SWEEPS, BY_HEIGHT]) {
      for (const seed of [1, 2, 3, 4, 5]) {
        const { plan, analysis } = simulate(seed, 6, params)
        expect(analysis.fixations).toHaveLength(plan.fixations.length)
        expect(analysis.metrics.regressionCount).toBe(plan.regressions)
        expect(analysis.metrics.returnSweepCount).toBe(plan.returnSweeps)
      }
    }
  })

  it('loses line assignment by height as noise approaches the line spacing', () => {
    // About 1 degree of noise against 1.5 degrees between lines: the regime
    // this prototype exists to detect.
    const { plan, analysis } = simulate(42, 45, BY_HEIGHT)
    const correct = match(plan.fixations, analysis.fixations).filter((p) => p.detected?.line === p.planned.line).length
    expect(correct / plan.fixations.length).toBeLessThan(0.8)
  })
})

describe('gaze height that cannot be trusted', () => {
  // What a real session showed: the estimate moves down the page half as far
  // as the eye does, and sits a line too high on top of that.
  const top = LAYOUT.lines[0].centerY
  const squashed: Warp = (x, y) => [x, top + 0.5 * (y - top) - 66]

  it('by height, most fixations land on the wrong line', () => {
    const { plan, analysis } = simulate(42, 6, BY_HEIGHT, squashed)
    const pairs = match(plan.fixations, analysis.fixations)
    const correct = pairs.filter((p) => p.detected?.line === p.planned.line).length
    expect(correct / plan.fixations.length).toBeLessThan(0.3)
    expect(analysis.metrics.returnSweepCount).toBeLessThan(plan.returnSweeps)
  })

  it('by counting return sweeps, every fixation keeps its true line', () => {
    for (const seed of [42, 1, 2, 3]) {
      const { plan, analysis } = simulate(seed, 6, BY_SWEEPS, squashed)
      const pairs = match(plan.fixations, analysis.fixations)
      for (const { planned, detected } of pairs) expect(detected?.line).toBe(planned.line)
      expect(analysis.metrics.returnSweepCount).toBe(plan.returnSweeps)
      expect(analysis.metrics.regressionCount).toBe(plan.regressions)
      expect(analysis.metrics.otherCount).toBe(0)
      expect(analysis.metrics.unassignedFixations).toBe(0)
    }
  })

  it('by counting return sweeps, dwell time per line matches the planned reading time', () => {
    const { plan, analysis } = simulate(42, 6, BY_SWEEPS, squashed)
    LAYOUT.lines.forEach((line) => {
      const truth = plan.fixations.filter((f) => f.line === line.index).reduce((acc, f) => acc + (f.tEnd - f.tStart), 0)
      expect(Math.abs(analysis.metrics.dwellPerLineMs[line.index] - truth)).toBeLessThan(0.15 * truth)
    })
  })

  it('keeps both assignments side by side so they can be compared', () => {
    const { analysis } = simulate(42, 6, BY_SWEEPS, squashed)
    expect(analysis.linesBySweeps).not.toEqual(analysis.linesByHeight)
    expect(analysis.fixations.map((f) => f.line)).toEqual(analysis.linesBySweeps)
  })

  it('by counting return sweeps, a fixation after the last expected sweep has no line', () => {
    // The reader finishes, then looks back at the start of the text: one sweep too many.
    const rng = mulberry32(9)
    const plan = planReadingScanpath(LAYOUT, rng, { t0: 500, fixationMs: [200, 260], saccadeMs: 30, returnSweepMs: 50, regressionProb: 0 })
    const last = plan.fixations[plan.fixations.length - 1]
    const first = plan.fixations[0]
    const lookingBack = { ...first, tStart: last.tEnd + 50, tEnd: last.tEnd + 650 }
    const samples = sampleScanpath([...plan.fixations, lookingBack], rng, { hz: 30, noisePx: 6, timeJitterMs: 2 })
    const analysis = analyzeRecording(samples, LAYOUT.lines, G, BY_SWEEPS)
    // That last movement is the eyes leaving the text, not a line change.
    expect(analysis.sweeps).toHaveLength(plan.returnSweeps)
    expect(analysis.exitSweep).not.toBeNull()
    expect(analysis.fixations[analysis.fixations.length - 1].line).toBeNull()
    expect(analysis.metrics.unassignedFixations).toBeGreaterThanOrEqual(1)
    expect(analysis.metrics.returnSweepCount).toBe(plan.returnSweeps)
  })
})

describe('planReadingScanpath', () => {
  it('can require regressions to span a minimum distance', () => {
    // Words only 40 px apart, like short function words.
    const dense = makeGridLayout({ nLines: 3, wordsPerLine: 12, left: 100, top: 100, wordWidth: 30, wordGap: 10, linePitch: 66 })
    const options = { fixationMs: [200, 200] as [number, number], saccadeMs: 30, regressionProb: 0.5 }
    const leftward = (minPx?: number) => {
      const { fixations, regressions } = planReadingScanpath(dense, mulberry32(3), { ...options, regressionMinPx: minPx })
      const jumps: number[] = []
      for (let i = 1; i < fixations.length; i++) {
        const dx = fixations[i].x - fixations[i - 1].x
        if (fixations[i].line === fixations[i - 1].line && dx < 0) jumps.push(-dx)
      }
      expect(jumps).toHaveLength(regressions)
      return jumps
    }
    expect(Math.min(...leftward())).toBe(40) // default: the previous word
    const wide = leftward(120)
    expect(wide.length).toBeGreaterThan(3)
    expect(Math.min(...wide)).toBeGreaterThanOrEqual(120)
  })
})

describe('processSamples', () => {
  const steady = (n: number): GazeSample[] => Array.from({ length: n }, (_, i) => ({ t: i * 33, x: 400, y: 300 }))

  it('pads blinks: neighbours of an invalid sample are not used', () => {
    const samples = steady(20)
    samples[10] = { t: 10 * 33, x: null, y: null }
    const out = processSamples(samples, DEFAULT_PIPELINE)
    expect(out[10]).toMatchObject({ valid: false, used: false, xs: null, ys: null })
    expect(out[9]).toMatchObject({ valid: true, used: false, xs: null }) // 33 ms before the blink
    expect(out[11]).toMatchObject({ valid: true, used: false, xs: null })
    expect(out[8].used).toBe(true) // 66 ms away: outside the 50 ms pad
    expect(out[12].used).toBe(true)
    expect(out.filter((s) => s.valid)).toHaveLength(19)
  })

  it('can turn padding off', () => {
    const samples = steady(20)
    samples[10] = { t: 10 * 33, x: null, y: null }
    const out = processSamples(samples, { ...DEFAULT_PIPELINE, blinkPadMs: 0 })
    expect(out.filter((s) => s.used)).toHaveLength(19)
  })

  it('restarts smoothing after a long gap instead of gliding across it', () => {
    const before = steady(10)
    const after: GazeSample[] = Array.from({ length: 10 }, (_, i) => ({ t: 2000 + i * 33, x: 900, y: 300 }))
    const out = processSamples([...before, ...after], DEFAULT_PIPELINE)
    expect(out[10].xs).toBe(900) // first sample after the gap is taken as is
  })

  it('treats non-finite values as invalid', () => {
    const out = processSamples([{ t: 0, x: Number.NaN, y: 5 }, { t: 33, x: 5, y: Number.POSITIVE_INFINITY }], DEFAULT_PIPELINE)
    expect(out.every((s) => !s.valid && !s.used)).toBe(true)
  })

  it('handles an empty recording', () => {
    const analysis = analyzeRecording([], LAYOUT.lines, G, DEFAULT_PIPELINE)
    expect(analysis.fixations).toEqual([])
    expect(analysis.sweeps).toEqual([])
    expect(analysis.lineChangesExpected).toBe(5)
    expect(analysis.metrics.fixationCount).toBe(0)
    expect(analysis.sampling.hz).toBeNull()
  })

  it('does not count the eyes leaving the text at the end as a line change', () => {
    const { plan, samples } = simulate(42, 6)
    // The reader finishes, then looks down and to the left for the key for 1.5 s.
    const end = plan.fixations[plan.fixations.length - 1].tEnd
    const leaving: GazeSample[] = Array.from({ length: 45 }, (_, i) => ({ t: end + 60 + i * 33, x: 260, y: 800 }))
    const all = [...samples, ...leaving]

    const analysis = analyzeRecording(all, LAYOUT.lines, G, DEFAULT_PIPELINE)
    expect(analysis.sweeps).toHaveLength(5)
    expect(analysis.exitSweep).not.toBeNull()
    expect(analysis.exitSweep!.tStart).toBeGreaterThan(end - 400)
    // What the eyes rested on after leaving is not time on the last line.
    const after = analysis.fixations.filter((f) => f.tStart >= end)
    expect(after.length).toBeGreaterThan(0)
    expect(after.every((f) => f.line === null)).toBe(true)

    // Without the grace the same recording has one line change too many.
    const strict = analyzeRecording(all, LAYOUT.lines, G, { ...DEFAULT_PIPELINE, sweep: { ...DEFAULT_PIPELINE.sweep, endGraceMs: 0 } })
    expect(strict.sweeps).toHaveLength(6)
    expect(strict.exitSweep).toBeNull()
  })

  it('looks for no sweeps where there is no text', () => {
    // Calibration and validation recordings go through the same pipeline.
    const samples = Array.from({ length: 90 }, (_, i) => ({ t: i * 33, x: i % 30 < 15 ? 1200 : 200, y: 300 }))
    const analysis = analyzeRecording(samples, [], G, DEFAULT_PIPELINE)
    expect(analysis.sweeps).toEqual([])
    expect(analysis.lineChangesExpected).toBe(0)
    expect(analysis.fixations.every((f) => f.line === null)).toBe(true)
  })
})
