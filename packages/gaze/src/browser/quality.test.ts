import { describe, expect, it } from 'vitest'
import { computeValidation } from '../analysis/calibration.ts'
import type { FaceObservation } from './features.ts'
import { lineTimesMs, assignableLinePct } from './lineTimes.ts'
import { assessFraming, assessLight, estimateDistanceCm, meanLuma, screenGeometry, DEFAULT_DISTANCE_CM } from './quality.ts'
import { dotCheckLayout, VALIDATION_POINTS, toViewport } from './targets.ts'
import type { Fixation } from '../types.ts'

const obs = (o: Partial<FaceObservation>): FaceObservation => ({
  features: [],
  centerX: 0.5,
  centerY: 0.45,
  interOcular: 0.15,
  openness: 0.3,
  pose: { yawDeg: 0, pitchDeg: 0, rollDeg: 0 },
  ...o,
})

describe('estimateDistanceCm', () => {
  it('inverts the pinhole model', () => {
    // At 60 cm a 60-degree camera sees 2 * 60 * tan(30) = 69.3 cm; 6.3 cm of it is 0.0909.
    expect(estimateDistanceCm(6.3 / (2 * 60 * Math.tan(Math.PI / 6)))).toBeCloseTo(60, 6)
    expect(estimateDistanceCm(0)).toBeNull()
  })
})

describe('assessFraming', () => {
  it('accepts a centred face at a normal distance', () => {
    const f = assessFraming(obs({ interOcular: 0.1 }))
    expect(f.centered).toBe(true)
    expect(f.distance).toBe('ok')
  })

  it('says too close, too far, off centre and turned', () => {
    expect(assessFraming(obs({ interOcular: 0.25 })).distance).toBe('perto')
    expect(assessFraming(obs({ interOcular: 0.05 })).distance).toBe('longe')
    expect(assessFraming(obs({ interOcular: 0.1, centerX: 0.8 })).centered).toBe(false)
    expect(assessFraming(obs({ interOcular: 0.1, pose: { yawDeg: 30, pitchDeg: 0, rollDeg: 0 } })).turned).toBe(true)
  })
})

describe('light', () => {
  it('computes mean luma of RGBA data', () => {
    expect(meanLuma([255, 255, 255, 255, 0, 0, 0, 255])).toBeCloseTo(127.5, 6)
    expect(meanLuma([])).toBeNull()
  })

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

describe('dotCheckLayout', () => {
  it('centres a grid of lines with the given pitch', () => {
    const l = dotCheckLayout({ width: 1000, height: 800, lines: 4, wordsPerLine: 5, linePitch: 80, columnWidth: 600 })
    expect(l.lines).toHaveLength(4)
    expect(l.words).toHaveLength(20)
    expect(l.lines[1].centerY - l.lines[0].centerY).toBe(80)
    expect(l.lines[0].top).toBe(240)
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
