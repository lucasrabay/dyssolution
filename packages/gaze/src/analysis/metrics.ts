// Saccade classification, reading metrics and sampling statistics.

import type { Fixation, GazeSample, LineBox, Saccade, SaccadeKind } from '../types.ts'
import { mean, median, sampleSd } from './stats.ts'

export interface SaccadeParams {
  regressionMinPx: number
  /** A move to the next line is a return sweep when it goes left by at least this fraction of the line width. */
  returnSweepMinFraction: number
  /**
   * True when the lines were assigned by counting return sweeps: the line
   * index then only changes at a detected sweep, so every move to the next
   * line is one, whatever the distance between the two fixations.
   */
  lineChangesAreSweeps?: boolean
}

/**
 * One saccade per pair of consecutive fixations, classified from the lines
 * the two fixations were assigned to. See SaccadeKind for the categories.
 */
export function buildSaccades(
  fixations: readonly Fixation[],
  lines: readonly LineBox[],
  params: SaccadeParams,
): Saccade[] {
  const widthOf = new Map<number, number>()
  for (const line of lines) widthOf.set(line.index, line.right - line.left)

  const saccades: Saccade[] = []
  for (let i = 0; i + 1 < fixations.length; i++) {
    const a = fixations[i]
    const b = fixations[i + 1]
    const dx = b.x - a.x
    const dy = b.y - a.y
    let kind: SaccadeKind = 'other'
    if (a.line !== null && b.line !== null) {
      if (a.line === b.line) {
        kind = dx < -params.regressionMinPx ? 'regression' : 'forward'
      } else if (b.line === a.line + 1) {
        const width = widthOf.get(a.line) ?? 0
        if (params.lineChangesAreSweeps || (width > 0 && dx < -params.returnSweepMinFraction * width)) kind = 'return-sweep'
      }
    }
    saccades.push({ from: a.index, to: b.index, tStart: a.tEnd, tEnd: b.tStart, x1: a.x, y1: a.y, x2: b.x, y2: b.y, dx, dy, kind })
  }
  return saccades
}

export interface SamplingStats {
  nSamples: number
  nValid: number
  validPct: number | null
  durationMs: number
  /** Achieved rate of the provider, valid or not: (n - 1) / duration. */
  hz: number | null
  meanIsiMs: number | null
  /** Standard deviation of the inter-sample interval. */
  jitterMs: number | null
  maxIsiMs: number | null
}

export function samplingStats(samples: readonly GazeSample[]): SamplingStats {
  const n = samples.length
  let nValid = 0
  for (const s of samples) if (s.x !== null && s.y !== null) nValid += 1
  const intervals: number[] = []
  for (let i = 1; i < n; i++) intervals.push(samples[i].t - samples[i - 1].t)
  const durationMs = n >= 2 ? samples[n - 1].t - samples[0].t : 0
  return {
    nSamples: n,
    nValid,
    validPct: n > 0 ? (100 * nValid) / n : null,
    durationMs,
    hz: n >= 2 && durationMs > 0 ? ((n - 1) * 1000) / durationMs : null,
    meanIsiMs: mean(intervals),
    jitterMs: sampleSd(intervals),
    maxIsiMs: intervals.length > 0 ? Math.max(...intervals) : null,
  }
}

export interface ReadingMetrics {
  fixationCount: number
  meanFixationMs: number | null
  medianFixationMs: number | null
  forwardCount: number
  regressionCount: number
  returnSweepCount: number
  otherCount: number
  /** Fixations that could not be assigned to a line. */
  unassignedFixations: number
  /** Summed fixation duration per line, indexed by line. */
  dwellPerLineMs: number[]
}

export function readingMetrics(
  fixations: readonly Fixation[],
  saccades: readonly Saccade[],
  lineCount: number,
): ReadingMetrics {
  const durations = fixations.map((f) => f.duration)
  const dwell = new Array<number>(lineCount).fill(0)
  let unassigned = 0
  for (const f of fixations) {
    if (f.line === null || f.line < 0 || f.line >= lineCount) unassigned += 1
    else dwell[f.line] += f.duration
  }
  const count = (kind: SaccadeKind) => saccades.filter((s) => s.kind === kind).length
  return {
    fixationCount: fixations.length,
    meanFixationMs: mean(durations),
    medianFixationMs: median(durations),
    forwardCount: count('forward'),
    regressionCount: count('regression'),
    returnSweepCount: count('return-sweep'),
    otherCount: count('other'),
    unassignedFixations: unassigned,
    dwellPerLineMs: dwell,
  }
}
