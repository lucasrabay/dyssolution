// The shared processing pipeline, identical for every provider:
//
//   raw samples -> validity + blink padding -> One Euro smoothing
//               -> I-DT fixations -> line assignment -> saccades -> metrics
//
// Lines are assigned both ways (by counting return sweeps and by gaze height)
// so the two can be compared; `lineAssignment` picks the one the fixations,
// saccades and metrics are built on.

import type { LineAssignment, PipelineParams } from '../config.ts'
import type { Fixation, GazeSample, LineBox, Saccade, ScreenGeometry } from '../types.ts'
import { detectFixationsIDT, type TimedPoint } from './idt.ts'
import { assignFixationLines } from './lines.ts'
import { buildSaccades, readingMetrics, samplingStats, type ReadingMetrics, type SamplingStats } from './metrics.ts'
import { OneEuroFilter } from './oneEuro.ts'
import { median } from './stats.ts'
import { assignFixationLinesBySweeps, detectReturnSweeps, dropExitSweep, typicalLineWidthPx, type ReturnSweep } from './sweeps.ts'
import { degToPx } from './visualAngle.ts'

export interface ProcessedSample {
  t: number
  /** Raw estimate, null when the provider reported no valid gaze. */
  x: number | null
  y: number | null
  /** Provider-reported validity. */
  valid: boolean
  /** Valid and not next to an invalid sample; only these are smoothed and analysed. */
  used: boolean
  /** Smoothed estimate, null when the sample is not used. */
  xs: number | null
  ys: number | null
}

export type SmoothingParams = Pick<PipelineParams, 'blinkPadMs' | 'oneEuro' | 'filterResetGapMs'>

/** Validity, blink padding and smoothing. The raw values are kept untouched. */
export function processSamples(samples: readonly GazeSample[], params: SmoothingParams): ProcessedSample[] {
  const n = samples.length
  const valid = samples.map(
    (s) => s.x !== null && s.y !== null && Number.isFinite(s.x) && Number.isFinite(s.y),
  )

  // The frames around a blink show a half-closed eye and give wild estimates,
  // so samples close in time to an invalid one are not used either.
  const used = valid.slice()
  if (params.blinkPadMs > 0) {
    let lastInvalid = -Infinity
    for (let i = 0; i < n; i++) {
      if (!valid[i]) lastInvalid = samples[i].t
      else if (samples[i].t - lastInvalid <= params.blinkPadMs) used[i] = false
    }
    let nextInvalid = Infinity
    for (let i = n - 1; i >= 0; i--) {
      if (!valid[i]) nextInvalid = samples[i].t
      else if (nextInvalid - samples[i].t <= params.blinkPadMs) used[i] = false
    }
  }

  const fx = new OneEuroFilter(params.oneEuro)
  const fy = new OneEuroFilter(params.oneEuro)
  let lastUsedT = -Infinity
  return samples.map((s, i) => {
    if (!used[i]) return { t: s.t, x: s.x, y: s.y, valid: valid[i], used: false, xs: null, ys: null }
    if (s.t - lastUsedT > params.filterResetGapMs) {
      fx.reset()
      fy.reset()
    }
    lastUsedT = s.t
    return {
      t: s.t,
      x: s.x,
      y: s.y,
      valid: true,
      used: true,
      xs: fx.filter(s.x as number, s.t),
      ys: fy.filter(s.y as number, s.t),
    }
  })
}

/** Smoothed, usable samples as points for fixation detection. */
export function smoothedPoints(samples: readonly ProcessedSample[]): TimedPoint[] {
  const points: TimedPoint[] = []
  for (const s of samples) {
    if (s.used && s.xs !== null && s.ys !== null) points.push({ t: s.t, x: s.xs, y: s.ys })
  }
  return points
}

/**
 * Fixation windows are found on the smoothed signal, which is stable but
 * trails the eye by about a frame. A window can therefore hold a raw sample
 * that already belongs to the next fixation. The position is taken as the
 * median of the raw samples in the window: no filter lag, and one stray
 * sample at either end does not move it.
 */
export function rawMedianPositions(fixations: readonly Fixation[], samples: readonly ProcessedSample[]): Fixation[] {
  let cursor = 0
  return fixations.map((f) => {
    while (cursor < samples.length && samples[cursor].t < f.tStart) cursor += 1
    const xs: number[] = []
    const ys: number[] = []
    for (let i = cursor; i < samples.length && samples[i].t <= f.tEnd; i++) {
      const s = samples[i]
      if (!s.used || s.x === null || s.y === null) continue
      xs.push(s.x)
      ys.push(s.y)
    }
    const x = median(xs)
    const y = median(ys)
    return x !== null && y !== null ? { ...f, x, y } : f
  })
}

export interface RecordingAnalysis {
  samples: ProcessedSample[]
  /** `line` holds the assignment in use (`lineAssignment`). */
  fixations: Fixation[]
  saccades: Saccade[]
  metrics: ReadingMetrics
  sampling: SamplingStats
  lineAssignment: LineAssignment
  /** Line of each fixation under either assignment, in the order of `fixations`. */
  linesBySweeps: (number | null)[]
  linesByHeight: (number | null)[]
  /** Return sweeps found in the horizontal signal; empty when there is no text. */
  sweeps: ReturnSweep[]
  /** The eyes leaving the text at the end (see dropExitSweep): not a line change, so not in `sweeps`. */
  exitSweep: ReturnSweep | null
  /** Line changes of a reading that goes through the lines once, in order. */
  lineChangesExpected: number
  /** Thresholds actually applied, in px, for reporting. */
  dispersionPx: number
  regressionMinPx: number
  sweepMinDropPx: number
}

export function analyzeRecording(
  samples: readonly GazeSample[],
  lines: readonly LineBox[],
  geometry: ScreenGeometry,
  params: PipelineParams,
): RecordingAnalysis {
  const processed = processSamples(samples, params)
  const dispersionPx = degToPx(params.idt.dispersionDeg, geometry)
  const regressionMinPx = degToPx(params.regressionMinDeg, geometry)
  const points = smoothedPoints(processed)
  const detected = detectFixationsIDT(points, {
    dispersionPx,
    minDurationMs: params.idt.minDurationMs,
    maxGapMs: params.idt.maxGapMs,
    maxHeadTrimMs: params.idt.maxHeadTrimMs,
  })
  const positioned = rawMedianPositions(detected, processed)

  const sweepMinDropPx = params.sweep.minDropFraction * (typicalLineWidthPx(lines) ?? 0)
  const detectedSweeps =
    lines.length > 0
      ? detectReturnSweeps(points, {
          minDropPx: sweepMinDropPx,
          windowMs: params.sweep.windowMs,
          minIntervalMs: params.sweep.minIntervalMs,
          startGraceMs: params.sweep.startGraceMs,
        })
      : []
  const lineChangesExpected = Math.max(0, lines.length - 1)
  const { sweeps, exitSweep } = dropExitSweep(detectedSweeps, lineChangesExpected, points, {
    endGraceMs: params.sweep.endGraceMs,
    minDropPx: sweepMinDropPx,
  })
  // Lines are counted on every detected sweep, so what the eyes fixate after
  // leaving the text gets no line instead of being added to the last one.
  const bySweeps = lines.length > 0 ? assignFixationLinesBySweeps(positioned, detectedSweeps, lines.length) : positioned
  const byHeight = assignFixationLines(positioned, lines)

  const fixations = params.lineAssignment === 'sweeps' ? bySweeps : byHeight
  const saccades = buildSaccades(fixations, lines, {
    regressionMinPx,
    returnSweepMinFraction: params.returnSweepMinFraction,
    lineChangesAreSweeps: params.lineAssignment === 'sweeps',
  })
  return {
    samples: processed,
    fixations,
    saccades,
    metrics: readingMetrics(fixations, saccades, lines.length),
    sampling: samplingStats(samples),
    lineAssignment: params.lineAssignment,
    linesBySweeps: bySweeps.map((f) => f.line),
    linesByHeight: byHeight.map((f) => f.line),
    sweeps,
    exitSweep,
    lineChangesExpected,
    dispersionPx,
    regressionMinPx,
    sweepMinDropPx,
  }
}
