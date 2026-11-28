// Moving-target test: a dot steps along simulated text lines, so the true
// line and horizontal position are known at every instant.
//
// The eye trails a stepping target by a reaction delay, and each estimator
// adds its own processing delay. That lag is estimated first and removed, so
// the reported errors are spatial rather than "the eye had not arrived yet".

import type { Fixation, LineBox, ScreenGeometry, TargetStep } from '../types.ts'
import { assignLine, linePitchPx } from './lines.ts'
import type { ProcessedSample } from './pipeline.ts'
import { mean, median, sampleSd } from './stats.ts'
import { sweepsBefore, type ReturnSweep } from './sweeps.ts'
import { pxToDeg } from './visualAngle.ts'

/** The step being shown at time `t`, or null before the first / after the last. */
export function targetAt(steps: readonly TargetStep[], t: number): TargetStep | null {
  let lo = 0
  let hi = steps.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (t < steps[mid].tOn) hi = mid - 1
    else if (t >= steps[mid].tOff) lo = mid + 1
    else return steps[mid]
  }
  return null
}

export interface LagOptions {
  maxLagMs: number
  stepMs: number
  /** Errors are clipped at this many px so a few wild samples do not decide the lag. */
  clipPx?: number
}

/**
 * Lag that best aligns gaze x with target x: the delay minimising the mean
 * clipped |x_gaze(t) - x_target(t - lag)|. Null when there is too little data.
 */
export function estimateLagMs(
  points: readonly { t: number; x: number }[],
  steps: readonly TargetStep[],
  options: LagOptions,
): number | null {
  if (points.length < 10 || steps.length < 2) return null
  const clip = options.clipPx ?? 400
  let best: number | null = null
  let bestCost = Infinity
  for (let lag = 0; lag <= options.maxLagMs; lag += options.stepMs) {
    let sum = 0
    let count = 0
    for (const p of points) {
      const step = targetAt(steps, p.t - lag)
      if (!step) continue
      sum += Math.min(Math.abs(p.x - step.x), clip)
      count += 1
    }
    if (count < 10) continue
    const cost = sum / count
    if (cost < bestCost - 1e-9) {
      bestCost = cost
      best = lag
    }
  }
  return best
}

/** A detected sweep counts for a line change of the target when it happens within this time of it. */
const SWEEP_MATCH_MS = 500

export interface TargetTestResult {
  lagMs: number | null
  nFixations: number
  /** Fixations that overlap the test in time (after lag compensation). */
  nScored: number

  /** Lines by counting return sweeps: % of scored fixations given the line the target was on. */
  sweepCorrectLinePct: number | null
  sweepPerLineCorrectPct: (number | null)[]
  /** Same measure on individual smoothed samples instead of fixations. */
  sweepSampleCorrectLinePct: number | null
  /** Line changes of the target path. */
  lineChangesExpected: number
  /** Return sweeps found in the gaze during the test. */
  lineChangesDetected: number
  /** Line changes of the target matched by a detected sweep. */
  lineChangesFound: number
  /** Detected sweeps that match no line change of the target. */
  lineChangesFalse: number

  /** Lines by gaze height: % of scored fixations nearest to the line the target was on. */
  correctLinePct: number | null
  perLineCorrectPct: (number | null)[]
  sampleCorrectLinePct: number | null

  horizErrMedianPx: number | null
  horizErrMedianDeg: number | null
  /** Signed mean vertical error; positive = gaze below the target. */
  vertErrMeanPx: number | null
  vertErrSdPx: number | null
  /** Mean |vertical error| in units of the line spacing. */
  vertErrAbsMeanLines: number | null
}

/** What the test needs from the analysis of the recording (a RecordingAnalysis fits). */
export interface TargetTestInput {
  fixations: readonly Fixation[]
  /** Line of each fixation under either assignment, in the order of `fixations`. */
  linesBySweeps: readonly (number | null)[]
  linesByHeight: readonly (number | null)[]
  sweeps: readonly ReturnSweep[]
  samples: readonly ProcessedSample[]
}

function pct(correct: number, scored: number): number | null {
  return scored > 0 ? (100 * correct) / scored : null
}

export function analyzeTargetTest(
  input: TargetTestInput,
  steps: readonly TargetStep[],
  lines: readonly LineBox[],
  geometry: ScreenGeometry,
  lagOptions: LagOptions,
): TargetTestResult {
  const { fixations, linesBySweeps, linesByHeight, sweeps, samples } = input
  const points: { t: number; x: number; y: number }[] = []
  for (const s of samples) if (s.used && s.xs !== null && s.ys !== null) points.push({ t: s.t, x: s.xs, y: s.ys })

  const lagMs = estimateLagMs(points, steps, lagOptions)
  const lag = lagMs ?? 0
  const pitch = linePitchPx(lines)

  const perLine = lines.map(() => ({ scored: 0, bySweeps: 0, byHeight: 0 }))
  const horiz: number[] = []
  const vert: number[] = []
  let scored = 0
  let correctBySweeps = 0
  let correctByHeight = 0
  fixations.forEach((f, i) => {
    const step = targetAt(steps, (f.tStart + f.tEnd) / 2 - lag)
    if (!step) return
    scored += 1
    const hitBySweeps = linesBySweeps[i] === step.line
    const hitByHeight = linesByHeight[i] === step.line
    if (hitBySweeps) correctBySweeps += 1
    if (hitByHeight) correctByHeight += 1
    const line = perLine[step.line]
    if (line) {
      line.scored += 1
      if (hitBySweeps) line.bySweeps += 1
      if (hitByHeight) line.byHeight += 1
    }
    horiz.push(Math.abs(f.x - step.x))
    vert.push(f.y - step.y)
  })

  let sampleScored = 0
  let sampleBySweeps = 0
  let sampleByHeight = 0
  for (const p of points) {
    const step = targetAt(steps, p.t - lag)
    if (!step) continue
    sampleScored += 1
    if (sweepsBefore(sweeps, p.t) === step.line) sampleBySweeps += 1
    if (assignLine(p.y, lines, pitch ?? Infinity) === step.line) sampleByHeight += 1
  }

  // Each line change of the target should show up as one sweep, about `lag` later.
  const changes: number[] = []
  for (let i = 1; i < steps.length; i++) if (steps[i].line !== steps[i - 1].line) changes.push(steps[i].tOn + lag)
  const taken = new Set<number>()
  let found = 0
  for (const change of changes) {
    let best = -1
    let bestDist = SWEEP_MATCH_MS
    sweeps.forEach((sweep, i) => {
      const dist = Math.abs((sweep.tStart + sweep.tEnd) / 2 - change)
      if (!taken.has(i) && dist <= bestDist) {
        best = i
        bestDist = dist
      }
    })
    if (best >= 0) {
      taken.add(best)
      found += 1
    }
  }

  const horizMedian = median(horiz)
  const vertAbsMean = mean(vert.map(Math.abs))
  return {
    lagMs,
    nFixations: fixations.length,
    nScored: scored,
    sweepCorrectLinePct: pct(correctBySweeps, scored),
    sweepPerLineCorrectPct: perLine.map((l) => pct(l.bySweeps, l.scored)),
    sweepSampleCorrectLinePct: pct(sampleBySweeps, sampleScored),
    lineChangesExpected: changes.length,
    lineChangesDetected: sweeps.length,
    lineChangesFound: found,
    lineChangesFalse: sweeps.length - found,
    correctLinePct: pct(correctByHeight, scored),
    perLineCorrectPct: perLine.map((l) => pct(l.byHeight, l.scored)),
    sampleCorrectLinePct: pct(sampleByHeight, sampleScored),
    horizErrMedianPx: horizMedian,
    horizErrMedianDeg: horizMedian === null ? null : pxToDeg(horizMedian, geometry),
    vertErrMeanPx: mean(vert),
    vertErrSdPx: sampleSd(vert),
    vertErrAbsMeanLines: vertAbsMean !== null && pitch ? vertAbsMean / pitch : null,
  }
}
