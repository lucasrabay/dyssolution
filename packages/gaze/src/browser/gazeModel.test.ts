import { describe, expect, it } from 'vitest'
import { gaussian, mulberry32 } from '../analysis/synthetic.ts'
import { fitGazeModel, predictGaze, trimCalibrationRows, type CalibrationRow } from './gazeModel.ts'
import { CALIBRATION_POINTS, VALIDATION_POINTS, toViewport } from './targets.ts'

const W = 1440
const H = 900

/** Features a linear eye would give for a screen point, plus a constant head pose and noise. */
function featuresFor(x: number, y: number, rng: () => number, noise: number): number[] {
  const u = 0.3 + 0.4 * (x / W)
  const v = -0.05 + 0.1 * (y / H)
  const n = () => noise * gaussian(rng)
  return [u + n(), v + n(), u + n(), -v + n(), 0.3 + 0.05 * (y / H) + n(), 0, 0, 0, 0.5, 0.45, 0.12]
}

function rowsFor(points: readonly { x: number; y: number }[], rng: () => number, noise: number, perPoint = 20): CalibrationRow[] {
  const rows: CalibrationRow[] = []
  points.forEach((p, target) => {
    const { x, y } = toViewport(p, W, H)
    for (let i = 0; i < perPoint; i++) rows.push({ target, features: featuresFor(x, y, rng, noise), x, y })
  })
  return rows
}

describe('fitGazeModel', () => {
  it('maps unseen points back to the screen when the eye is linear', () => {
    const rng = mulberry32(3)
    const model = fitGazeModel(rowsFor(CALIBRATION_POINTS, rng, 0.002))
    expect(model).not.toBeNull()
    for (const p of VALIDATION_POINTS) {
      const { x, y } = toViewport(p, W, H)
      const f = featuresFor(x, y, rng, 0)
      const g = predictGaze(model!, f)
      expect(Math.hypot(g.x - x, g.y - y)).toBeLessThan(40)
    }
    expect(model!.targets).toBe(9)
    expect(model!.cvErrorPx).not.toBeNull()
  })

  it('needs at least a few rows', () => {
    expect(fitGazeModel(rowsFor(CALIBRATION_POINTS.slice(0, 1), mulberry32(1), 0.01, 3))).toBeNull()
  })

  it('handles constant features without blowing up', () => {
    const rows = rowsFor(CALIBRATION_POINTS, mulberry32(5), 0.002)
    const model = fitGazeModel(rows)!
    const g = predictGaze(model, rows[0].features)
    expect(Number.isFinite(g.x) && Number.isFinite(g.y)).toBe(true)
  })
})

describe('trimCalibrationRows', () => {
  it('drops the rows farthest from each target median', () => {
    const rows = rowsFor(CALIBRATION_POINTS.slice(0, 2), mulberry32(9), 0.001, 10)
    rows[0] = { ...rows[0], features: rows[0].features.map((v, i) => (i < 4 ? v + 0.5 : v)) }
    const kept = trimCalibrationRows(rows, 0.8)
    expect(kept).toHaveLength(16)
    expect(kept).not.toContain(rows[0])
  })
})
