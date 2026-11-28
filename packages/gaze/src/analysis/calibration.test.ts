import { describe, expect, it } from 'vitest'
import type { GazeSample, ScreenGeometry, TargetWindow } from '../types.ts'
import { computeValidation } from './calibration.ts'
import { angularDistanceDeg, pxToDeg } from './visualAngle.ts'

const G: ScreenGeometry = { screenWidthCm: 34, screenWidthPx: 1440, distanceCm: 60 }
const CENTER = { x: 720, y: 450 }
const DT = 1000 / 30

const WINDOWS: TargetWindow[] = [
  { x: 720, y: 450, tStart: 1000, tEnd: 1800 },
  { x: 300, y: 200, tStart: 3000, tEnd: 3800 },
  { x: 1100, y: 700, tStart: 5000, tEnd: 5800 },
]

/** Samples covering every window, at target + offset, alternating +-jitter in x. */
function gazeAt(dx: number, dy: number, jitter = 0): GazeSample[] {
  const samples: GazeSample[] = []
  for (const w of WINDOWS) {
    let i = 0
    // Start before the window: those samples must be ignored.
    for (let t = w.tStart - 400; t <= w.tEnd; t += DT, i++) {
      const inside = t >= w.tStart
      samples.push({ t, x: (inside ? w.x + dx : 0) + (i % 2 ? jitter : -jitter), y: inside ? w.y + dy : 0 })
    }
  }
  return samples
}

describe('computeValidation', () => {
  it('reports a known constant offset as the accuracy', () => {
    const r = computeValidation(gazeAt(10, -20), WINDOWS, G, CENTER)
    expect(r.pointsUsed).toBe(3)
    expect(r.accuracyPx).toBeCloseTo(Math.hypot(10, 20), 6)
    const expectedDeg =
      WINDOWS.reduce((acc, w) => acc + angularDistanceDeg({ x: w.x + 10, y: w.y - 20 }, w, G, CENTER), 0) / 3
    expect(r.accuracyDeg).toBeCloseTo(expectedDeg, 9)
    expect(r.accuracyXDeg).toBeCloseTo(pxToDeg(10, G), 9)
    expect(r.accuracyYDeg).toBeCloseTo(pxToDeg(20, G), 9)
    expect(r.points[1]).toMatchObject({ x: 300, y: 200 })
    expect(r.points[1].errXPx).toBeCloseTo(10, 9)
    expect(r.points[1].errYPx).toBeCloseTo(-20, 9)
    expect(r.validPct).toBe(100)
  })

  it('is zero for perfect gaze, with zero sample-to-sample spread', () => {
    const r = computeValidation(gazeAt(0, 0), WINDOWS, G, CENTER)
    expect(r.accuracyDeg).toBeCloseTo(0, 9)
    expect(r.precisionRmsDeg).toBeCloseTo(0, 9)
  })

  it('reports precision as the RMS of successive-sample distances', () => {
    // Alternating +-3 px in x: every successive pair is 6 px apart.
    const r = computeValidation(gazeAt(0, 0, 3), WINDOWS.slice(0, 1), G, CENTER)
    expect(r.precisionRmsDeg).toBeCloseTo(pxToDeg(6, G), 4)
    // Jitter that averages out leaves accuracy near zero (window has an odd/even sample count).
    expect(r.accuracyPx as number).toBeLessThan(0.5)
  })

  it('skips invalid samples and does not pair across them', () => {
    const samples = gazeAt(0, 0, 3).map((s, i) => (i % 5 === 0 ? { t: s.t, x: null, y: null } : s))
    const r = computeValidation(samples, WINDOWS, G, CENTER)
    expect(r.validPct as number).toBeLessThan(85)
    expect(r.validPct as number).toBeGreaterThan(75)
    // Every remaining successive pair is still exactly 6 px apart.
    expect(r.precisionRmsDeg as number).toBeGreaterThan(pxToDeg(6, G) * 0.9)
    expect(r.precisionRmsDeg as number).toBeLessThan(pxToDeg(6, G) * 1.1)
  })

  it('does not count a point with too few valid samples', () => {
    const samples = gazeAt(5, 5).map((s) => (s.t >= 3000 && s.t <= 3800 ? { t: s.t, x: null, y: null } : s))
    const r = computeValidation(samples, WINDOWS, G, CENTER)
    expect(r.pointsUsed).toBe(2)
    expect(r.points[1].errDeg).toBeNull()
    expect(r.points[1].n).toBe(0)
    expect(r.accuracyPx).toBeCloseTo(Math.hypot(5, 5), 6)
  })

  it('returns nulls when there is no usable gaze at all', () => {
    const samples: GazeSample[] = gazeAt(0, 0).map((s) => ({ t: s.t, x: null, y: null }))
    const r = computeValidation(samples, WINDOWS, G, CENTER)
    expect(r.pointsUsed).toBe(0)
    expect(r.accuracyDeg).toBeNull()
    expect(r.precisionRmsDeg).toBeNull()
    expect(r.validPct).toBe(0)
    expect(computeValidation([], WINDOWS, G, CENTER).validPct).toBeNull()
  })
})
