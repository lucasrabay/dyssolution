import { describe, expect, it } from 'vitest'
import type { Fixation } from '../types.ts'
import { assignFixationLinesBySweeps, detectReturnSweeps, sweepsBefore, typicalLineWidthPx, type SweepParams } from './sweeps.ts'
import { gaussian, makeGridLayout, mulberry32 } from './synthetic.ts'

// Text from x = 400 to x = 1000: a return sweep covers about 600 px.
const LEFT = 400
const RIGHT = 1000
const PARAMS: SweepParams = { minDropPx: 300, windowMs: 300, minIntervalMs: 500, startGraceMs: 500 }

interface ReadOptions {
  lines: number
  /** Time spent on each line. */
  lineMs: number
  noisePx?: number
  seed?: number
  /** Within-line jumps back: [line, fraction of the line read so far, size in px]. */
  regressions?: [number, number, number][]
}

/** Horizontal gaze of a reader at 30 Hz: left to right along each line, then back. */
function read(o: ReadOptions): { t: number; x: number }[] {
  const rng = mulberry32(o.seed ?? 1)
  const points: { t: number; x: number }[] = []
  const end = o.lines * o.lineMs
  for (let t = 0; t < end; t += 1000 / 30) {
    const line = Math.floor(t / o.lineMs)
    const progress = (t - line * o.lineMs) / o.lineMs
    let x = LEFT + progress * (RIGHT - LEFT)
    for (const [l, at, size] of o.regressions ?? []) {
      // Back by `size`, then reading on from there for 300 ms before catching up.
      if (l === line && progress >= at && progress < at + 300 / o.lineMs) x -= size
    }
    points.push({ t, x: x + (o.noisePx ?? 0) * gaussian(rng) })
  }
  return points
}

describe('detectReturnSweeps', () => {
  it('finds one sweep per line change, at the time of the change', () => {
    const sweeps = detectReturnSweeps(read({ lines: 6, lineMs: 2000 }), PARAMS)
    expect(sweeps).toHaveLength(5)
    sweeps.forEach((sweep, i) => {
      const change = (i + 1) * 2000
      expect(Math.abs((sweep.tStart + sweep.tEnd) / 2 - change)).toBeLessThan(120)
      expect(sweep.tEnd).toBeGreaterThan(sweep.tStart)
      expect(sweep.dropPx).toBeGreaterThan(450)
    })
  })

  it('still finds them under heavy horizontal noise', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      expect(detectReturnSweeps(read({ lines: 8, lineMs: 2200, noisePx: 40, seed }), PARAMS)).toHaveLength(7)
    }
  })

  it('does not count a regression shorter than the threshold', () => {
    const points = read({ lines: 4, lineMs: 2000, regressions: [[0, 0.5, 200], [2, 0.7, 250]] })
    expect(detectReturnSweeps(points, PARAMS)).toHaveLength(3)
  })

  it('counts a regression longer than the threshold: the known weakness of the method', () => {
    // 420 px back in the middle of the second line: indistinguishable from a line change.
    const points = read({ lines: 4, lineMs: 2000, regressions: [[1, 0.4, 420]] })
    expect(detectReturnSweeps(points, PARAMS)).toHaveLength(4)
  })

  it('finds a sweep made during a blink', () => {
    // No samples from 150 ms before the second line change to 250 ms after it.
    const points = read({ lines: 4, lineMs: 2000 }).filter((p) => p.t < 3850 || p.t > 4250)
    const sweeps = detectReturnSweeps(points, PARAMS)
    expect(sweeps).toHaveLength(3)
    expect(sweeps[1].tStart).toBeLessThan(3850)
    expect(sweeps[1].tEnd).toBeGreaterThan(4250)
  })

  it('ignores the eyes travelling to the first word when the text appears', () => {
    // The gaze starts at the far right and reaches the first word after 300 ms.
    const travel = Array.from({ length: 9 }, (_, i) => ({ t: i * 33.3, x: i < 5 ? 1200 : LEFT }))
    const reading = read({ lines: 3, lineMs: 2000 }).map((p) => ({ t: p.t + 300, x: p.x }))
    expect(detectReturnSweeps([...travel, ...reading], PARAMS)).toHaveLength(2)
    expect(detectReturnSweeps([...travel, ...reading], { ...PARAMS, startGraceMs: 0 })).toHaveLength(3)
  })

  it('counts a sweep that bounces only once', () => {
    // After the first line the gaze lands, flicks back to the right and lands again 200 ms later.
    const points = read({ lines: 2, lineMs: 2000 }).map((p) => (p.t > 2100 && p.t < 2300 ? { t: p.t, x: RIGHT } : p))
    expect(detectReturnSweeps(points, PARAMS)).toHaveLength(1)
    expect(detectReturnSweeps(points, { ...PARAMS, minIntervalMs: 0 })).toHaveLength(2)
  })

  it('is not fooled by single-sample spikes', () => {
    const points = read({ lines: 3, lineMs: 2000 }).map((p, i) => (i % 17 === 5 ? { t: p.t, x: p.x - 500 } : p))
    expect(detectReturnSweeps(points, PARAMS)).toHaveLength(2)
  })

  it('returns nothing without data or without a threshold', () => {
    expect(detectReturnSweeps([], PARAMS)).toEqual([])
    expect(detectReturnSweeps([{ t: 0, x: 900 }], PARAMS)).toEqual([])
    expect(detectReturnSweeps(read({ lines: 3, lineMs: 2000 }), { ...PARAMS, minDropPx: 0 })).toEqual([])
  })
})

describe('line assignment by counting sweeps', () => {
  const sweeps = [
    { tStart: 1950, tEnd: 2050, dropPx: 600 },
    { tStart: 3950, tEnd: 4050, dropPx: 600 },
  ]
  const fix = (index: number, tStart: number, tEnd: number): Fixation => ({
    index,
    tStart,
    tEnd,
    duration: tEnd - tStart,
    x: 500,
    // Deliberately far from any line: height plays no part.
    y: 9000,
    n: 6,
    line: null,
  })

  it('counts the sweeps completed by a given time', () => {
    expect(sweepsBefore(sweeps, 0)).toBe(0)
    expect(sweepsBefore(sweeps, 1999)).toBe(0)
    expect(sweepsBefore(sweeps, 2000)).toBe(1)
    expect(sweepsBefore(sweeps, 3999)).toBe(1)
    expect(sweepsBefore(sweeps, 9000)).toBe(2)
    expect(sweepsBefore([], 9000)).toBe(0)
  })

  it('gives each fixation the line being read at its midpoint', () => {
    const fixations = [fix(0, 100, 400), fix(1, 1700, 1960), fix(2, 2060, 2300), fix(3, 3000, 3200), fix(4, 4100, 4400)]
    expect(assignFixationLinesBySweeps(fixations, sweeps, 3).map((f) => f.line)).toEqual([0, 0, 1, 1, 2])
  })

  it('leaves fixations without a line once the count runs past the last line', () => {
    const fixations = [fix(0, 100, 400), fix(1, 2100, 2300), fix(2, 4100, 4400)]
    // Two sweeps but only two lines: the second sweep left the text (or was false).
    expect(assignFixationLinesBySweeps(fixations, sweeps, 2).map((f) => f.line)).toEqual([0, 1, null])
  })

  it('does not modify its input', () => {
    const fixations = [fix(0, 2100, 2300)]
    assignFixationLinesBySweeps(fixations, sweeps, 3)
    expect(fixations[0].line).toBeNull()
  })
})

describe('typicalLineWidthPx', () => {
  it('is the median line width', () => {
    const layout = makeGridLayout({ nLines: 3, wordsPerLine: 5, left: 100, top: 100, wordWidth: 100, wordGap: 25, linePitch: 66 })
    expect(typicalLineWidthPx(layout.lines)).toBe(600)
    layout.lines[2].right = 400 // one short last line does not change the scale
    expect(typicalLineWidthPx(layout.lines)).toBe(600)
    expect(typicalLineWidthPx([])).toBeNull()
  })
})
