import { describe, expect, it } from 'vitest'
import type { Fixation } from '../types.ts'
import { assignFixationLinesBySweeps, detectReturnSweeps, dropExitSweep, sweepsBefore, typicalLineWidthPx, type ReturnSweep, type SweepParams } from './sweeps.ts'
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

/**
 * A screen that continues a text, with no start dot: the eyes rest at the end
 * of the screen before (right) for `restMs`, move to the first word, then read.
 */
function continued(restMs: number, o: ReadOptions): { t: number; x: number }[] {
  const rest: { t: number; x: number }[] = []
  for (let t = 0; t < restMs; t += 1000 / 30) rest.push({ t, x: RIGHT })
  return [...rest, ...read(o).map((p) => ({ t: p.t + restMs, x: p.x }))]
}

describe('a screen that continues a text, with no start dot', () => {
  it('does not take the eyes arriving from the screen before for a line change, however late they arrive', () => {
    for (const restMs of [200, 700, 1500]) {
      expect(detectReturnSweeps(continued(restMs, { lines: 5, lineMs: 1200 }), PARAMS), `rest ${restMs} ms`).toHaveLength(4)
    }
  })

  it('counts a fast reader\'s first line change, though it comes within a second', () => {
    // An adult reading a 3º ano screen in silence: about 0.8 s a line.
    for (const seed of [1, 2, 3, 4, 5]) {
      expect(detectReturnSweeps(continued(250, { lines: 5, lineMs: 800, noisePx: 30, seed }), PARAMS)).toHaveLength(4)
    }
  })
})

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
    // Without the grace too: the gaze had not yet moved right along line 1.
    expect(detectReturnSweeps([...travel, ...reading], { ...PARAMS, startGraceMs: 0 })).toHaveLength(2)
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

describe('dropExitSweep', () => {
  // A text with three line changes, read until t = 20000. Lines are 600 px wide.
  const sweep = (tStart: number): ReturnSweep => ({ tStart, tEnd: tStart + 100, dropPx: 500 })
  const three = [sweep(5000), sweep(10000), sweep(15000)]
  const END = 20000
  const P = { endGraceMs: 2500, minDropPx: 300 }
  /** Gaze from `from` to the end at 30 Hz: resting in one place, or reading on to the right. */
  const then = (from: number, how: 'rests' | 'reads') => {
    const rng = mulberry32(3)
    const points: { t: number; x: number }[] = [{ t: 0, x: LEFT }]
    for (let t = from; t <= END; t += 33) {
      const x = how === 'rests' ? LEFT : LEFT + ((t - from) / (END - from)) * (RIGHT - LEFT) * 0.8
      points.push({ t, x: x + 12 * gaussian(rng) })
    }
    return points
  }

  it('sets apart one sweep too many, close to the end, with nothing read after it', () => {
    const leaving = sweep(18500)
    const out = dropExitSweep([...three, leaving], 3, then(18600, 'rests'), P)
    expect(out.sweeps).toEqual(three)
    expect(out.exitSweep).toEqual(leaving)
  })

  it('keeps a late sweep when a line is read after it: the miscount happened earlier', () => {
    // A long regression was counted at 12000; the sweep at 18500 is the real
    // change to the last line. Forgiving it would hide wrong lines.
    const miscounted = [sweep(5000), sweep(10000), sweep(12000), sweep(18500)]
    expect(dropExitSweep(miscounted, 3, then(18600, 'reads'), P)).toEqual({ sweeps: miscounted, exitSweep: null })
  })

  it('keeps the last line change of the text when the count is right', () => {
    const late = [sweep(5000), sweep(10000), sweep(19000)]
    expect(dropExitSweep(late, 3, then(19100, 'rests'), P)).toEqual({ sweeps: late, exitSweep: null })
  })

  it('leaves one sweep too many alone when it comes earlier', () => {
    const early = [...three, sweep(17000)]
    expect(dropExitSweep(early, 3, then(17100, 'rests'), P)).toEqual({ sweeps: early, exitSweep: null })
  })

  it('leaves two sweeps too many alone', () => {
    const two = [...three, sweep(18000), sweep(19000)]
    expect(dropExitSweep(two, 3, then(19100, 'rests'), P)).toEqual({ sweeps: two, exitSweep: null })
  })

  it('does nothing when turned off, or without data', () => {
    const extra = [...three, sweep(19000)]
    expect(dropExitSweep(extra, 3, then(19100, 'rests'), { ...P, endGraceMs: 0 })).toEqual({ sweeps: extra, exitSweep: null })
    expect(dropExitSweep(extra, 3, [], P)).toEqual({ sweeps: extra, exitSweep: null })
    expect(dropExitSweep([], 0, then(0, 'rests'), P)).toEqual({ sweeps: [], exitSweep: null })
  })

  it('does not modify its input', () => {
    const input = [...three, sweep(19000)]
    dropExitSweep(input, 3, then(19100, 'rests'), P)
    expect(input).toHaveLength(4)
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
