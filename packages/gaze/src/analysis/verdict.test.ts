import { describe, expect, it } from 'vitest'
import { DEFAULT_VERDICT } from '../config.ts'
import { computeVerdict } from './verdict.ts'

// Default text: 66 px between lines, about 1.5 degrees. Accuracy limit = 0.75 degrees.
const SPACING = 1.5

/** Verdict of one provider when lines are assigned by gaze height. */
function statusOf(accuracyDeg: number | null, correctLinePct: number | null) {
  return computeVerdict([{ provider: 'p', accuracyDeg, correctLinePct, sweepCorrectLinePct: null }], SPACING, DEFAULT_VERDICT, 'height')
    .providers[0]
}

/** Verdict of one provider when lines are assigned by counting return sweeps. */
function sweepStatusOf(sweepCorrectLinePct: number | null, accuracyDeg: number | null = 2, correctLinePct: number | null = 20) {
  return computeVerdict([{ provider: 'p', accuracyDeg, correctLinePct, sweepCorrectLinePct }], SPACING, DEFAULT_VERDICT, 'sweeps')
    .providers[0]
}

describe('computeVerdict, lines by gaze height', () => {
  it('is reliable only when both measurements pass', () => {
    const v = statusOf(0.5, 92)
    expect(v.status).toBe('reliable')
    expect(v.heightStatus).toBe('reliable')
    expect(v.accuracyOk).toBe(true)
    expect(v.lineAssignmentOk).toBe(true)
  })

  it('is not reliable when accuracy exceeds half the line spacing', () => {
    const v = statusOf(1.2, 95)
    expect(v.status).toBe('not-reliable')
    expect(v.accuracyOk).toBe(false)
    expect(v.lineAssignmentOk).toBe(true)
  })

  it('is not reliable when fewer than 80% of fixations land on the right line', () => {
    const v = statusOf(0.4, 71)
    expect(v.status).toBe('not-reliable')
    expect(v.accuracyOk).toBe(true)
    expect(v.lineAssignmentOk).toBe(false)
  })

  it('treats the thresholds themselves as passing', () => {
    expect(statusOf(0.75, 80).status).toBe('reliable')
    expect(statusOf(0.7501, 80).status).toBe('not-reliable')
    expect(statusOf(0.75, 79.99).status).toBe('not-reliable')
  })

  it('is insufficient when a measurement is missing and nothing fails', () => {
    expect(statusOf(0.5, null).status).toBe('insufficient')
    expect(statusOf(null, 95).status).toBe('insufficient')
    expect(statusOf(null, null).status).toBe('insufficient')
  })

  it('is already not reliable when the one available measurement fails', () => {
    expect(statusOf(3, null).status).toBe('not-reliable')
    expect(statusOf(null, 40).status).toBe('not-reliable')
  })

  it('reports the limit and the line spacing the accuracy would need', () => {
    const verdict = computeVerdict(
      [{ provider: 'p', accuracyDeg: 2, correctLinePct: 50, sweepCorrectLinePct: null }],
      SPACING,
      DEFAULT_VERDICT,
      'height',
    )
    expect(verdict.accuracyLimitDeg).toBeCloseTo(0.75, 12)
    expect(verdict.providers[0].minLineSpacingDeg).toBeCloseTo(4, 12)
    expect(statusOf(null, 50).minLineSpacingDeg).toBeNull()
  })

  it('honours custom thresholds', () => {
    const lenient = { maxAccuracyToLineSpacing: 1, minCorrectLinePct: 60 }
    const v = computeVerdict([{ provider: 'p', accuracyDeg: 1.2, correctLinePct: 65, sweepCorrectLinePct: null }], SPACING, lenient, 'height')
    expect(v.providers[0].status).toBe('reliable')
  })

  it('names the provider that did better, line assignment first', () => {
    const pick = (a: [number | null, number | null], b: [number | null, number | null]) =>
      computeVerdict(
        [
          { provider: 'a', accuracyDeg: a[0], correctLinePct: a[1], sweepCorrectLinePct: null },
          { provider: 'b', accuracyDeg: b[0], correctLinePct: b[1], sweepCorrectLinePct: null },
        ],
        SPACING,
        DEFAULT_VERDICT,
        'height',
      ).best
    expect(pick([2.0, 60], [1.0, 40])).toBe('a') // better line assignment wins over better accuracy
    expect(pick([2.0, 50], [1.0, 50])).toBe('b') // tie on lines: lower error wins
    expect(pick([2.0, null], [1.0, null])).toBe('b')
    expect(pick([null, null], [3.0, null])).toBe('b') // only one has data
    expect(pick([null, null], [null, null])).toBeNull()
  })
})

describe('computeVerdict, lines by counting return sweeps', () => {
  it('is the default assignment', () => {
    const verdict = computeVerdict([{ provider: 'p', accuracyDeg: 2, correctLinePct: 20, sweepCorrectLinePct: 100 }], SPACING, DEFAULT_VERDICT)
    expect(verdict.lineAssignment).toBe('sweeps')
    expect(verdict.providers[0].status).toBe('reliable')
  })

  it('is reliable when the target test gives enough fixations the right line, whatever the accuracy', () => {
    // The numbers of a real session: 2 degrees of error, 20% of fixations on the right line by height.
    const v = sweepStatusOf(100)
    expect(v.status).toBe('reliable')
    expect(v.sweepStatus).toBe('reliable')
    expect(v.sweepAssignmentOk).toBe(true)
  })

  it('still reports the height verdict next to it', () => {
    const v = sweepStatusOf(100)
    expect(v.heightStatus).toBe('not-reliable')
    expect(v.accuracyOk).toBe(false)
    expect(v.lineAssignmentOk).toBe(false)
    expect(v.minLineSpacingDeg).toBeCloseTo(4, 12)
  })

  it('is not reliable when too few fixations get the right line', () => {
    // A missed or false sweep shifts every later fixation by a line.
    const v = sweepStatusOf(45, 0.4, 95)
    expect(v.status).toBe('not-reliable')
    expect(v.sweepAssignmentOk).toBe(false)
    expect(v.heightStatus).toBe('reliable') // good accuracy does not rescue it
  })

  it('treats the threshold itself as passing', () => {
    expect(sweepStatusOf(80).status).toBe('reliable')
    expect(sweepStatusOf(79.99).status).toBe('not-reliable')
  })

  it('is insufficient without a target test', () => {
    const v = sweepStatusOf(null, 0.4, null)
    expect(v.status).toBe('insufficient')
    expect(v.sweepAssignmentOk).toBeNull()
  })

  it('honours a custom minimum', () => {
    const strict = { maxAccuracyToLineSpacing: 0.5, minCorrectLinePct: 95 }
    const v = computeVerdict([{ provider: 'p', accuracyDeg: 2, correctLinePct: 20, sweepCorrectLinePct: 90 }], SPACING, strict, 'sweeps')
    expect(v.providers[0].status).toBe('not-reliable')
  })

  it('names the provider that did better by the assignment in use', () => {
    const inputs = [
      { provider: 'a', accuracyDeg: 2.2, correctLinePct: 16, sweepCorrectLinePct: 100 },
      { provider: 'b', accuracyDeg: 2.0, correctLinePct: 23, sweepCorrectLinePct: 88 },
    ]
    expect(computeVerdict(inputs, SPACING, DEFAULT_VERDICT, 'sweeps').best).toBe('a')
    expect(computeVerdict(inputs, SPACING, DEFAULT_VERDICT, 'height').best).toBe('b')
    // Tie on sweeps: lower error wins.
    const tie = inputs.map((v) => ({ ...v, sweepCorrectLinePct: 100 }))
    expect(computeVerdict(tie, SPACING, DEFAULT_VERDICT, 'sweeps').best).toBe('b')
  })
})
