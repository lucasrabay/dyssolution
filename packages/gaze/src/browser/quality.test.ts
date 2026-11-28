import { describe, expect, it } from 'vitest'
import { computeValidation } from '../analysis/calibration.ts'
import type { FaceBox } from './provider.ts'
import { lineTimesMs, assignableLinePct } from './lineTimes.ts'
import { assessFraming, assessLight, estimateDistanceCm, screenGeometry, DEFAULT_DISTANCE_CM } from './quality.ts'
import { CALIBRATION_POINTS, VALIDATION_POINTS, toViewport } from './targets.ts'
import type { Fixation } from '../types.ts'

/** A face box `w` wide (fraction of the frame), centred on (cx, cy). */
const box = (w: number, cx = 0.5, cy = 0.45): FaceBox => ({ x: cx - w / 2, y: cy - w * 0.95, w, h: w * 1.9 })

describe('estimateDistanceCm', () => {
  it('inverts the pinhole model', () => {
    // At 60 cm a 60-degree camera sees 2 * 60 * tan(30) = 69.3 cm; a 14 cm face is 0.202 of it.
    expect(estimateDistanceCm(14 / (2 * 60 * Math.tan(Math.PI / 6)))).toBeCloseTo(60, 6)
    expect(estimateDistanceCm(0)).toBeNull()
  })
})

describe('assessFraming', () => {
  it('accepts a centred face at a normal distance', () => {
    const f = assessFraming(box(0.2))
    expect(f.centered).toBe(true)
    expect(f.distance).toBe('ok')
  })

  it('says too close, too far and off centre', () => {
    expect(assessFraming(box(0.4)).distance).toBe('perto')
    expect(assessFraming(box(0.1)).distance).toBe('longe')
    expect(assessFraming(box(0.2, 0.8)).centered).toBe(false)
    expect(assessFraming(box(0.2, 0.5, 0.75)).centered).toBe(false)
  })

  it('accepts the synthetic provider\'s face box', () => {
    const f = assessFraming({ x: 0.39, y: 0.24, w: 0.22, h: 0.42 })
    expect(f.centered).toBe(true)
    expect(f.distance).toBe('ok')
  })
})

describe('light', () => {
  it('classifies dark, ok and washed-out pictures', () => {
    expect(assessLight(30)).toBe('escuro')
    expect(assessLight(120)).toBe('ok')
    expect(assessLight(240)).toBe('claro')
    expect(assessLight(null)).toBeNull()
  })
})

describe('screenGeometry', () => {
  it('falls back on implausible distances', () => {
    expect(screenGeometry({ screenWidthPx: 1440, distanceCm: 10 }).distanceCm).toBe(DEFAULT_DISTANCE_CM)
    expect(screenGeometry({ screenWidthPx: 1440, distanceCm: 55, screenWidthCm: 33 })).toEqual({ screenWidthPx: 1440, screenWidthCm: 33, distanceCm: 55 })
  })

  it('gives validation errors in degrees that match the assumed geometry', () => {
    // 1 cm off at 60 cm is 0.955 degrees; 48 CSS px per cm on a 30 cm, 1440 px screen.
    const g = screenGeometry({ screenWidthPx: 1440, screenWidthCm: 30, distanceCm: 60 })
    const center = { x: 720, y: 450 }
    const windows = VALIDATION_POINTS.map((p, i) => ({ ...toViewport(p, 1440, 900), tStart: i * 1000, tEnd: i * 1000 + 800 }))
    const samples = windows.flatMap((w) => Array.from({ length: 20 }, (_, k) => ({ t: w.tStart + k * 40, x: w.x + 48, y: w.y })))
    const r = computeValidation(samples, windows, g, center)
    expect(r.accuracyDeg).toBeGreaterThan(0.85)
    expect(r.accuracyDeg).toBeLessThan(0.96)
    expect(r.precisionRmsDeg).toBeCloseTo(0, 9)
  })
})

describe('calibration and validation targets', () => {
  const key = (p: { x: number; y: number }) => `${p.x},${p.y}`

  it('has more calibration targets than the estimator has features', () => {
    // MediaPipe fits 12 features and an offset per axis.
    expect(new Set(CALIBRATION_POINTS.map(key)).size).toBe(CALIBRATION_POINTS.length)
    expect(CALIBRATION_POINTS.length).toBeGreaterThanOrEqual(13)
  })

  it('validates away from where it calibrated', () => {
    for (const v of VALIDATION_POINTS) {
      const nearest = Math.min(...CALIBRATION_POINTS.map((c) => Math.hypot(c.x - v.x, c.y - v.y)))
      expect(nearest, key(v)).toBeGreaterThan(0.1)
    }
  })

  it('keeps every target on the screen', () => {
    for (const p of [...CALIBRATION_POINTS, ...VALIDATION_POINTS]) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(1)
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(1)
    }
  })
})

const fix = (line: number | null, tStart: number, tEnd: number): Fixation => ({ index: 0, tStart, tEnd, duration: tEnd - tStart, x: 0, y: 0, n: 5, line })

describe('lineTimesMs', () => {
  it('splits the reading at the sweeps when every line change was found', () => {
    const sweeps = [
      { tStart: 990, tEnd: 1010, dropPx: 400 },
      { tStart: 2990, tEnd: 3010, dropPx: 400 },
    ]
    expect(lineTimesMs(3, sweeps, [], 0, 4500)).toEqual([1000, 2000, 1500])
  })

  it('falls back to fixation spans, null where a line has none', () => {
    const times = lineTimesMs(3, [], [fix(0, 100, 300), fix(0, 400, 900), fix(2, 1000, 1200)], 0, 1500)
    expect(times).toEqual([800, null, 200])
    expect(assignableLinePct(times)).toBeCloseTo(66.67, 1)
  })
})
