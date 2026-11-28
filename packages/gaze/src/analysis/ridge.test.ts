import { describe, expect, it } from 'vitest'
import { fitRidge, predictRidge, solveLinearSystem } from './ridge.ts'
import { gaussian, mulberry32 } from './synthetic.ts'

/** Screen-like targets from 4 features through a known linear map plus noise. */
function makeData(n: number, noise: number, seed: number) {
  const rng = mulberry32(seed)
  const W = [
    [820, -15],
    [30, 610],
    [-140, 45],
    [12, -230],
  ]
  const b = [700, 420]
  const X: number[][] = []
  const Y: number[][] = []
  for (let i = 0; i < n; i++) {
    const x = [gaussian(rng), gaussian(rng), gaussian(rng), gaussian(rng)]
    X.push(x)
    Y.push([0, 1].map((j) => b[j] + x.reduce((acc, v, a) => acc + v * W[a][j], 0) + noise * gaussian(rng)))
  }
  return { X, Y, W, b }
}

describe('solveLinearSystem', () => {
  it('solves a small system with several right-hand sides', () => {
    const X = solveLinearSystem(
      [
        [2, 1],
        [1, 3],
      ],
      [
        [5, 2],
        [10, 1],
      ],
    )
    expect(X).not.toBeNull()
    expect(X![0][0]).toBeCloseTo(1, 12)
    expect(X![1][0]).toBeCloseTo(3, 12)
    expect(X![0][1]).toBeCloseTo(1, 12)
    expect(X![1][1]).toBeCloseTo(0, 12)
  })

  it('needs pivoting when the leading entry is zero', () => {
    const X = solveLinearSystem(
      [
        [0, 1],
        [1, 0],
      ],
      [[7], [9]],
    )
    expect(X).toEqual([[9], [7]])
  })

  it('returns null for a singular matrix', () => {
    expect(
      solveLinearSystem(
        [
          [1, 2],
          [2, 4],
        ],
        [[1], [2]],
      ),
    ).toBeNull()
  })
})

describe('fitRidge', () => {
  it('recovers a known linear mapping and its intercept', () => {
    const { X, Y, W, b } = makeData(300, 2, 7)
    const model = fitRidge(X, Y, 1e-6)
    expect(model).not.toBeNull()
    for (let a = 0; a < 4; a++) {
      for (let j = 0; j < 2; j++) expect(Math.abs(model!.weights[a][j] - W[a][j])).toBeLessThan(1)
    }
    // Intercept: the prediction at the origin of feature space.
    const origin = predictRidge(model!, [0, 0, 0, 0])
    expect(Math.abs(origin[0] - b[0])).toBeLessThan(1)
    expect(Math.abs(origin[1] - b[1])).toBeLessThan(1)
  })

  it('predicts held-out points to within the noise', () => {
    const train = makeData(300, 2, 11)
    const test = makeData(100, 0, 12)
    const model = fitRidge(train.X, train.Y, 1e-3)!
    let worst = 0
    test.X.forEach((x, i) => {
      const p = predictRidge(model, x)
      worst = Math.max(worst, Math.hypot(p[0] - test.Y[i][0], p[1] - test.Y[i][1]))
    })
    expect(worst).toBeLessThan(8)
  })

  it('shrinks the weights as lambda grows', () => {
    const { X, Y } = makeData(200, 2, 3)
    const norm = (lambda: number) => Math.hypot(...fitRidge(X, Y, lambda)!.weights.flat())
    expect(norm(10)).toBeLessThan(norm(1))
    expect(norm(1)).toBeLessThan(norm(1e-6))
  })

  it('stays well-behaved with a duplicated and a constant feature', () => {
    const { X, Y } = makeData(200, 2, 5)
    // Feature 4 repeats feature 0; feature 5 never changes (like a still head).
    const Xbad = X.map((x) => [...x, x[0], 0.3])
    const model = fitRidge(Xbad, Y, 1e-3)
    expect(model).not.toBeNull()
    expect(model!.weights.flat().every(Number.isFinite)).toBe(true)
    expect(Math.abs(model!.weights[5][0])).toBeLessThan(1e-9) // no variance, no weight
    const p = predictRidge(model!, Xbad[0])
    expect(Math.hypot(p[0] - Y[0][0], p[1] - Y[0][1])).toBeLessThan(10)
    // Without the penalty the same data is singular.
    expect(fitRidge(Xbad, Y, 0)).toBeNull()
  })

  it('returns null without enough rows', () => {
    expect(fitRidge([[1, 2]], [[3, 4]], 1e-3)).toBeNull()
    expect(fitRidge([], [], 1e-3)).toBeNull()
  })
})
