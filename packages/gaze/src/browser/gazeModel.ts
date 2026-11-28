// Per-person mapping from face features to screen position: ridge regression
// on standardised features, with the penalty picked by leaving out one
// calibration target at a time. Pure: no DOM.

import { fitRidge, predictRidge, type RidgeModel } from '../analysis/ridge.ts'
import type { Point } from '../types.ts'

export interface CalibrationRow {
  /** Index of the calibration target the row was collected on. */
  target: number
  features: readonly number[]
  /** Target position, CSS px of the viewport. */
  x: number
  y: number
}

export interface GazeModel {
  featureMean: number[]
  featureSd: number[]
  ridge: RidgeModel
  lambda: number
  /** Leave-one-target-out error of the chosen lambda, px (null with < 3 targets). */
  cvErrorPx: number | null
  targets: number
  rows: number
}

export const LAMBDAS = [0.001, 0.01, 0.1, 0.3, 1, 3]

function standardiser(rows: readonly CalibrationRow[]): { mean: number[]; sd: number[] } {
  const p = rows[0].features.length
  const mean = new Array<number>(p).fill(0)
  const sd = new Array<number>(p).fill(0)
  for (const r of rows) for (let a = 0; a < p; a++) mean[a] += r.features[a] / rows.length
  for (const r of rows) for (let a = 0; a < p; a++) sd[a] += (r.features[a] - mean[a]) ** 2 / rows.length
  // A feature that never changed carries no information: sd 1 leaves it at 0.
  return { mean, sd: sd.map((v) => (v > 1e-12 ? Math.sqrt(v) : 1)) }
}

function scale(f: readonly number[], mean: readonly number[], sd: readonly number[]): number[] {
  return f.map((v, a) => (v - mean[a]) / sd[a])
}

function fit(rows: readonly CalibrationRow[], lambda: number, mean: number[], sd: number[]): RidgeModel | null {
  return fitRidge(
    rows.map((r) => scale(r.features, mean, sd)),
    rows.map((r) => [r.x, r.y]),
    lambda,
  )
}

/** Fit the mapping. Null when there are too few rows or the system is singular. */
export function fitGazeModel(rows: readonly CalibrationRow[], lambdas: readonly number[] = LAMBDAS): GazeModel | null {
  if (rows.length < 4) return null
  const { mean, sd } = standardiser(rows)
  const targets = [...new Set(rows.map((r) => r.target))]

  let bestLambda = lambdas[Math.floor(lambdas.length / 2)]
  let bestErr: number | null = null
  if (targets.length >= 3) {
    for (const lambda of lambdas) {
      let sum = 0
      let n = 0
      for (const held of targets) {
        const train = rows.filter((r) => r.target !== held)
        const model = fit(train, lambda, mean, sd)
        if (!model) continue
        for (const r of rows) {
          if (r.target !== held) continue
          const [px, py] = predictRidge(model, scale(r.features, mean, sd))
          sum += Math.hypot(px - r.x, py - r.y)
          n += 1
        }
      }
      if (n === 0) continue
      const err = sum / n
      if (bestErr === null || err < bestErr) {
        bestErr = err
        bestLambda = lambda
      }
    }
  }

  const ridge = fit(rows, bestLambda, mean, sd)
  if (!ridge) return null
  return { featureMean: mean, featureSd: sd, ridge, lambda: bestLambda, cvErrorPx: bestErr, targets: targets.length, rows: rows.length }
}

export function predictGaze(model: GazeModel, features: readonly number[]): Point {
  const [x, y] = predictRidge(model.ridge, scale(features, model.featureMean, model.featureSd))
  return { x, y }
}

/**
 * Drops the rows of each target that sit far from that target's median
 * features (the eye still travelling, a blink edge). Keeps at least half.
 */
export function trimCalibrationRows(rows: readonly CalibrationRow[], keepFraction = 0.8): CalibrationRow[] {
  const byTarget = new Map<number, CalibrationRow[]>()
  for (const r of rows) {
    const list = byTarget.get(r.target) ?? []
    list.push(r)
    byTarget.set(r.target, list)
  }
  const out: CalibrationRow[] = []
  for (const list of byTarget.values()) {
    const p = list[0].features.length
    const med = new Array<number>(p)
    for (let a = 0; a < p; a++) {
      const vals = list.map((r) => r.features[a]).sort((x, y) => x - y)
      med[a] = vals[Math.floor(vals.length / 2)]
    }
    // Distance on the eye features only (first four), where travel shows.
    const dist = (r: CalibrationRow) => Math.hypot(...[0, 1, 2, 3].map((a) => r.features[a] - med[a]))
    const keep = Math.max(Math.ceil(list.length * Math.max(0.5, keepFraction)), Math.min(list.length, 2))
    out.push(...[...list].sort((a, b) => dist(a) - dist(b)).slice(0, keep))
  }
  return out
}
