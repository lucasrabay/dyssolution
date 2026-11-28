// Feasibility verdict: can this setup support line-level reading analysis?
//
// A fixation can be given its line in two ways (see LineAssignment), and each
// has its own rule. Thresholds are in VerdictParams.
//
//   by counting return sweeps
//     not reliable  if  the moving-target test gives the right line to fewer
//                       than the minimum % of fixations
//     reliable      if  it was measured and reaches the minimum
//
//   by gaze height
//     not reliable  if  accuracy > ratio x line spacing   (both in degrees)
//               or  if  correct-line assignment in the moving-target test < minimum
//     reliable      if  both were measured and both pass
//
//   insufficient    if  nothing fails but a measurement is missing
//
// The moving target goes through the lines once, in order, which is exactly
// what counting sweeps assumes. A pass there says the sweeps can be seen with
// this setup; it does not cover a reader who skips or re-reads a line.
//
// This says something about the measurement setup only. It is not, and must
// never be presented as, a statement about a reader.

import type { LineAssignment, VerdictParams } from '../config.ts'

export type VerdictStatus = 'reliable' | 'not-reliable' | 'insufficient'

export interface VerdictInput {
  provider: string
  /** Mean angular error from validation, in degrees. */
  accuracyDeg: number | null
  /** % of moving-target fixations given the correct line by counting return sweeps. */
  sweepCorrectLinePct: number | null
  /** % of moving-target fixations given the correct line by gaze height. */
  correctLinePct: number | null
}

export interface ProviderVerdict extends VerdictInput {
  /** Verdict for the assignment in use. */
  status: VerdictStatus
  sweepStatus: VerdictStatus
  heightStatus: VerdictStatus
  sweepAssignmentOk: boolean | null
  accuracyOk: boolean | null
  /** Correct-line assignment by gaze height. */
  lineAssignmentOk: boolean | null
  /** Smallest line spacing (deg) that this accuracy would pass the height rule with. */
  minLineSpacingDeg: number | null
}

export interface Verdict {
  /** The assignment the session's analysis uses; `status` and `best` refer to it. */
  lineAssignment: LineAssignment
  lineSpacingDeg: number
  /** Largest accuracy error (deg) that passes the height rule at this line spacing. */
  accuracyLimitDeg: number
  providers: ProviderVerdict[]
  /** Provider that did better, or null when none has any measurement. */
  best: string | null
}

function lineScore(v: VerdictInput, lineAssignment: LineAssignment): number | null {
  return lineAssignment === 'sweeps' ? v.sweepCorrectLinePct : v.correctLinePct
}

/** Negative when `a` did better than `b`. Line assignment in use first, then accuracy. */
function compare(a: VerdictInput, b: VerdictInput, lineAssignment: LineAssignment): number {
  const la = lineScore(a, lineAssignment)
  const lb = lineScore(b, lineAssignment)
  if (la !== null && lb !== null && la !== lb) return lb - la
  if (a.accuracyDeg !== null && b.accuracyDeg !== null && a.accuracyDeg !== b.accuracyDeg) {
    return a.accuracyDeg - b.accuracyDeg
  }
  const measured = (v: VerdictInput) => (v.accuracyDeg !== null ? 1 : 0) + (lineScore(v, lineAssignment) !== null ? 1 : 0)
  return measured(b) - measured(a)
}

export function computeVerdict(
  inputs: readonly VerdictInput[],
  lineSpacingDeg: number,
  params: VerdictParams,
  lineAssignment: LineAssignment = 'sweeps',
): Verdict {
  const accuracyLimitDeg = params.maxAccuracyToLineSpacing * lineSpacingDeg
  const reaches = (pct: number | null) => (pct === null ? null : pct >= params.minCorrectLinePct)

  const providers = inputs.map((input): ProviderVerdict => {
    const sweepAssignmentOk = reaches(input.sweepCorrectLinePct)
    const sweepStatus: VerdictStatus =
      sweepAssignmentOk === null ? 'insufficient' : sweepAssignmentOk ? 'reliable' : 'not-reliable'

    const accuracyOk = input.accuracyDeg === null ? null : input.accuracyDeg <= accuracyLimitDeg
    const lineAssignmentOk = reaches(input.correctLinePct)
    let heightStatus: VerdictStatus
    if (accuracyOk === false || lineAssignmentOk === false) heightStatus = 'not-reliable'
    else if (accuracyOk === true && lineAssignmentOk === true) heightStatus = 'reliable'
    else heightStatus = 'insufficient'

    return {
      ...input,
      status: lineAssignment === 'sweeps' ? sweepStatus : heightStatus,
      sweepStatus,
      heightStatus,
      sweepAssignmentOk,
      accuracyOk,
      lineAssignmentOk,
      minLineSpacingDeg: input.accuracyDeg === null ? null : input.accuracyDeg / params.maxAccuracyToLineSpacing,
    }
  })

  const measured = inputs.filter(
    (v) => v.accuracyDeg !== null || v.correctLinePct !== null || v.sweepCorrectLinePct !== null,
  )
  const best = measured.length > 0 ? [...measured].sort((a, b) => compare(a, b, lineAssignment))[0].provider : null
  return { lineAssignment, lineSpacingDeg, accuracyLimitDeg, providers, best }
}
