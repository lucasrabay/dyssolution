// Where the calibration and validation targets go. Pure: no DOM.

import type { Point } from '../types.ts'

/**
 * 13 calibration points, as fractions of the viewport: a 3 x 3 grid near the
 * edges and four points inside it, in an order with short moves.
 *
 * This is the prototype's grid, the one the real sessions (about 2 degrees of
 * error) were run with. The MediaPipe estimator fits 12 features and an
 * offset per axis, so it needs at least 13 different targets to be pinned
 * down by the targets and not only by the ridge penalty.
 */
export const CALIBRATION_POINTS: readonly Point[] = [
  { x: 0.06, y: 0.08 },
  { x: 0.5, y: 0.08 },
  { x: 0.94, y: 0.08 },
  { x: 0.72, y: 0.29 },
  { x: 0.28, y: 0.29 },
  { x: 0.06, y: 0.5 },
  { x: 0.5, y: 0.5 },
  { x: 0.94, y: 0.5 },
  { x: 0.72, y: 0.71 },
  { x: 0.28, y: 0.71 },
  { x: 0.06, y: 0.92 },
  { x: 0.5, y: 0.92 },
  { x: 0.94, y: 0.92 },
]

/**
 * 5 validation points, none of them calibrated and none next to a calibrated
 * one, so the error is not flattered. From the prototype's validation grid.
 */
export const VALIDATION_POINTS: readonly Point[] = [
  { x: 0.39, y: 0.5 },
  { x: 0.17, y: 0.2 },
  { x: 0.83, y: 0.2 },
  { x: 0.83, y: 0.8 },
  { x: 0.17, y: 0.8 },
]

export function toViewport(p: Point, width: number, height: number): Point {
  return { x: p.x * width, y: p.y * height }
}
