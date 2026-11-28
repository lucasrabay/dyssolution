import { describe, expect, it } from 'vitest'
import { DEFAULT_PIPELINE } from '../config.ts'
import { makeGridLayout, mulberry32, planReadingScanpath, sampleScanpath } from '../analysis/synthetic.ts'
import { typicalLineWidthPx } from '../analysis/sweeps.ts'
import { GazeWatchdog, OnlineSweepCounter, RateMeter } from './online.ts'

const LAYOUT = makeGridLayout({ nLines: 5, wordsPerLine: 7, left: 200, top: 150, wordWidth: 90, wordGap: 25, linePitch: 83 })

function counter(lineCount = LAYOUT.lines.length) {
  const s = DEFAULT_PIPELINE.sweep
  return new OnlineSweepCounter({
    minDropPx: s.minDropFraction * (typicalLineWidthPx(LAYOUT.lines) ?? 0),
    windowMs: s.windowMs,
    minIntervalMs: s.minIntervalMs,
    startGraceMs: s.startGraceMs,
    lineCount,
    oneEuro: DEFAULT_PIPELINE.oneEuro,
  })
}

describe('OnlineSweepCounter', () => {
  it('does not count the eyes arriving late from the screen before, and counts a fast first line change', () => {
    const c = counter(3)
    // Resting at the right end of the screen before for 1.2 s, then to the first word.
    const xs: [number, number][] = []
    for (let t = 0; t < 1200; t += 33) xs.push([t, 950])
    // Three lines of 0.8 s each, from x = 200 to 950.
    for (let line = 0; line < 3; line++) {
      const t0 = 1233 + line * 800
      for (let t = t0; t < t0 + 800; t += 33) xs.push([t, 200 + ((t - t0) / 800) * 750])
    }
    for (const [t, x] of xs) c.push(t, x)
    expect(c.sweeps).toBe(2)
  })

  it('follows the line of a noisy 30 Hz reading as it happens', () => {
    const rng = mulberry32(11)
    const plan = planReadingScanpath(LAYOUT, rng, { t0: 500, fixationMs: [180, 320], saccadeMs: 30, returnSweepMs: 50, regressionProb: 0.1 })
    const samples = sampleScanpath(plan.fixations, rng, { hz: 30, noisePx: 8, timeJitterMs: 2 })
    const c = counter()
    let correct = 0
    let scored = 0
    for (const s of samples) {
      const line = c.push(s.t, s.x as number)
      const truth = plan.fixations.find((f) => s.t >= f.tStart && s.t <= f.tEnd)
      if (!truth) continue
      scored += 1
      if (line === truth.line) correct += 1
    }
    expect(c.sweeps).toBe(LAYOUT.lines.length - 1)
    expect(correct / scored).toBeGreaterThan(0.9)
  })

  it('ignores the first movement to the text and gives null past the last line', () => {
    const c = counter(2)
    // Jump from the right to the left at t=100 (inside the start grace), then two real sweeps.
    const xs: [number, number][] = [[0, 900], [50, 900], [100, 200]]
    for (let t = 133; t < 2000; t += 33) xs.push([t, 200 + (t - 133) * 0.4])
    xs.push([2033, 200])
    for (let t = 2066; t < 4000; t += 33) xs.push([t, 200 + (t - 2066) * 0.4])
    for (let t = 4033; t < 4300; t += 33) xs.push([t, 200])
    const lines = xs.map(([t, x]) => c.push(t, x))
    expect(lines[3]).toBe(0)
    expect(c.sweeps).toBe(2)
    expect(lines[lines.length - 1]).toBeNull()
  })
})

describe('RateMeter', () => {
  it('measures a steady rate', () => {
    const m = new RateMeter(2000)
    for (let t = 0; t <= 3000; t += 40) m.push(t)
    expect(m.hz()).toBeCloseTo(25, 0)
  })

  it('falls when events stop', () => {
    const m = new RateMeter(2000)
    for (let t = 0; t <= 1000; t += 40) m.push(t)
    expect(m.hz(2500)! < 25).toBe(true)
    expect(m.hz(5000)).toBe(0)
  })
})

describe('GazeWatchdog', () => {
  it('says nothing while gaze keeps coming', () => {
    const w = new GazeWatchdog()
    for (let t = 0; t <= 10000; t += 33) w.push(t, true)
    expect(w.check(10000)).toBeNull()
  })

  it('reports a lost face after the gap', () => {
    const w = new GazeWatchdog()
    for (let t = 0; t <= 4000; t += 33) w.push(t, true)
    for (let t = 4033; t <= 9000; t += 33) w.push(t, false)
    expect(w.check(9000)).toBe('no-face')
  })

  it('reports a rate too low to measure', () => {
    const w = new GazeWatchdog()
    for (let t = 0; t <= 10000; t += 200) w.push(t, true)
    expect(w.check(10000)).toBe('low-rate')
  })

  it('waits out the warm-up', () => {
    const w = new GazeWatchdog()
    w.push(0, false)
    expect(w.check(2000)).toBeNull()
  })
})
