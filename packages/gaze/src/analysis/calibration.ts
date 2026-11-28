// Accuracy and precision from a validation run: the user fixates known
// targets and we compare where the estimator says they looked.
//
// Both are computed on raw (unsmoothed) samples, as is conventional:
//   accuracy  = mean angular offset between the mean gaze and each target
//   precision = RMS of the angular distance between successive samples (RMS-S2S)

import type { GazeSample, Point, ScreenGeometry, TargetWindow } from '../types.ts'
import { mean, rms } from './stats.ts'
import { angularDistanceDeg, pxToDeg } from './visualAngle.ts'

export interface PointValidation {
  x: number
  y: number
  /** Valid samples inside the collection window. */
  n: number
  meanX: number | null
  meanY: number | null
  errXPx: number | null
  errYPx: number | null
  errPx: number | null
  errDeg: number | null
}

export interface ValidationResult {
  points: PointValidation[]
  /** Points with enough valid samples to count. */
  pointsUsed: number
  accuracyDeg: number | null
  accuracyPx: number | null
  /** Mean absolute horizontal / vertical error, in degrees. */
  accuracyXDeg: number | null
  accuracyYDeg: number | null
  precisionRmsDeg: number | null
  /** % of samples inside the collection windows that were valid. */
  validPct: number | null
}

export function computeValidation(
  samples: readonly GazeSample[],
  windows: readonly TargetWindow[],
  geometry: ScreenGeometry,
  center: Point,
  minSamples = 3,
): ValidationResult {
  const points: PointValidation[] = []
  const s2s: number[] = []
  let inWindow = 0
  let validInWindow = 0

  for (const w of windows) {
    let sumX = 0
    let sumY = 0
    let n = 0
    let prev: Point | null = null
    for (const s of samples) {
      if (s.t < w.tStart || s.t > w.tEnd) continue
      inWindow += 1
      if (s.x === null || s.y === null) {
        prev = null // only successive valid samples form a sample-to-sample pair
        continue
      }
      validInWindow += 1
      sumX += s.x
      sumY += s.y
      n += 1
      const cur = { x: s.x, y: s.y }
      if (prev) s2s.push(angularDistanceDeg(prev, cur, geometry, center))
      prev = cur
    }

    if (n < minSamples) {
      points.push({ x: w.x, y: w.y, n, meanX: null, meanY: null, errXPx: null, errYPx: null, errPx: null, errDeg: null })
      continue
    }
    const meanX = sumX / n
    const meanY = sumY / n
    points.push({
      x: w.x,
      y: w.y,
      n,
      meanX,
      meanY,
      errXPx: meanX - w.x,
      errYPx: meanY - w.y,
      errPx: Math.hypot(meanX - w.x, meanY - w.y),
      errDeg: angularDistanceDeg({ x: meanX, y: meanY }, { x: w.x, y: w.y }, geometry, center),
    })
  }

  const used = points.filter((p) => p.errDeg !== null)
  return {
    points,
    pointsUsed: used.length,
    accuracyDeg: mean(used.map((p) => p.errDeg as number)),
    accuracyPx: mean(used.map((p) => p.errPx as number)),
    accuracyXDeg: mean(used.map((p) => pxToDeg(Math.abs(p.errXPx as number), geometry))),
    accuracyYDeg: mean(used.map((p) => pxToDeg(Math.abs(p.errYPx as number), geometry))),
    precisionRmsDeg: rms(s2s),
    validPct: inWindow > 0 ? (100 * validInWindow) / inWindow : null,
  }
}
