// Closed-form ridge regression with an unpenalised intercept.
//
//   W = (Xc' Xc / n + lambda I)^-1  Xc' Yc / n
//
// where Xc and Yc are the inputs and targets centred on their means. Dividing
// by n makes lambda independent of how many calibration samples were taken.

export interface RidgeModel {
  xMean: number[]
  yMean: number[]
  /** weights[feature][output] */
  weights: number[][]
  lambda: number
  n: number
}

/**
 * Solve A X = B for X (A is p x p, B is p x k) by Gauss-Jordan elimination
 * with partial pivoting. Returns null when A is singular.
 */
export function solveLinearSystem(A: readonly number[][], B: readonly number[][]): number[][] | null {
  const p = A.length
  const m = A.map((row, i) => [...row, ...B[i]])
  const width = m[0]?.length ?? 0
  for (let col = 0; col < p; col++) {
    let pivot = col
    for (let r = col + 1; r < p; r++) {
      if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r
    }
    if (Math.abs(m[pivot][col]) < 1e-12) return null
    if (pivot !== col) {
      const tmp = m[pivot]
      m[pivot] = m[col]
      m[col] = tmp
    }
    const d = m[col][col]
    for (let c = col; c < width; c++) m[col][c] /= d
    for (let r = 0; r < p; r++) {
      if (r === col) continue
      const f = m[r][col]
      if (f === 0) continue
      for (let c = col; c < width; c++) m[r][c] -= f * m[col][c]
    }
  }
  return m.map((row) => row.slice(p))
}

/** Fit rows of X (n x p) to rows of Y (n x k). Returns null with fewer than 2 rows. */
export function fitRidge(X: readonly number[][], Y: readonly number[][], lambda: number): RidgeModel | null {
  const n = X.length
  if (n < 2 || Y.length !== n) return null
  const p = X[0].length
  const k = Y[0].length

  const xMean = new Array<number>(p).fill(0)
  const yMean = new Array<number>(k).fill(0)
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < p; a++) xMean[a] += X[i][a] / n
    for (let j = 0; j < k; j++) yMean[j] += Y[i][j] / n
  }

  const gram = Array.from({ length: p }, () => new Array<number>(p).fill(0))
  const cross = Array.from({ length: p }, () => new Array<number>(k).fill(0))
  const xc = new Array<number>(p)
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < p; a++) xc[a] = X[i][a] - xMean[a]
    for (let a = 0; a < p; a++) {
      for (let b = a; b < p; b++) gram[a][b] += (xc[a] * xc[b]) / n
      for (let j = 0; j < k; j++) cross[a][j] += (xc[a] * (Y[i][j] - yMean[j])) / n
    }
  }
  for (let a = 0; a < p; a++) {
    for (let b = 0; b < a; b++) gram[a][b] = gram[b][a]
    gram[a][a] += lambda
  }

  const weights = solveLinearSystem(gram, cross)
  if (!weights) return null
  return { xMean, yMean, weights, lambda, n }
}

export function predictRidge(model: RidgeModel, x: readonly number[]): number[] {
  const out = [...model.yMean]
  for (let a = 0; a < model.xMean.length; a++) {
    const xc = x[a] - model.xMean[a]
    for (let j = 0; j < out.length; j++) out[j] += xc * model.weights[a][j]
  }
  return out
}
