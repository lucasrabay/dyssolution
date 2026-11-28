// Return sweeps (the jump from the end of one line to the start of the next)
// found in the horizontal gaze signal, and line assignment by counting them.
//
// A webcam estimate is often too far off vertically to say which line the
// gaze is on, but the horizontal signal still shows the saw-tooth of reading:
// slow progress to the right, then one large, fast movement back to the left.
// Counting those movements gives the line index without using gaze height.
//
// The method assumes the lines are read once, in order, starting on the first.
// A line that is skipped or read again shifts the count for everything after
// it, and a regression longer than the threshold is taken for a line change.

import type { Fixation, LineBox } from '../types.ts'
import { median } from './stats.ts'

export interface SweepParams {
  /** Smallest leftward movement that counts as a return sweep, in px. */
  minDropPx: number
  /** The movement has to complete within this time. */
  windowMs: number
  /** Two sweeps cannot start closer together than this (nobody reads a line that fast). */
  minIntervalMs: number
  /**
   * A sweep that starts within this time of the first sample is ignored: the
   * eyes are still travelling to the first word, and no line can be finished
   * that soon.
   */
  startGraceMs: number
}

export interface ReturnSweep {
  /** Start of the leftward movement: the gaze is at its rightmost. */
  tStart: number
  /** End of the movement: the gaze is at its leftmost. */
  tEnd: number
  dropPx: number
}

/** Width of the median filter applied to x before measuring movements, in samples. */
const MEDIAN_SAMPLES = 5
/**
 * A gap in the samples (a blink) counts as at most this much time, so a sweep
 * made while the eye was closed is still found: readers often blink at the
 * end of a line.
 */
const GAP_CAP_MS = 100

function medianFilter(values: readonly number[], width: number): number[] {
  const half = Math.floor(width / 2)
  return values.map((_, i) => median(values.slice(Math.max(0, i - half), i + half + 1)) as number)
}

/**
 * Large, fast leftward movements in a time-ordered series of gaze x.
 * Pass the smoothed, usable samples; invalid samples are simply absent.
 */
export function detectReturnSweeps(points: readonly { t: number; x: number }[], params: SweepParams): ReturnSweep[] {
  const n = points.length
  if (n < 2 || !(params.minDropPx > 0)) return []
  const x = medianFilter(
    points.map((p) => p.x),
    MEDIAN_SAMPLES,
  )
  // Elapsed time with gaps shortened.
  const elapsed = new Array<number>(n).fill(0)
  for (let i = 1; i < n; i++) elapsed[i] = elapsed[i - 1] + Math.min(points[i].t - points[i - 1].t, GAP_CAP_MS)

  const sweeps: ReturnSweep[] = []
  let i = 0
  while (i < n) {
    // Leftmost point reached within the window that starts at i.
    let low = i
    for (let j = i + 1; j < n && elapsed[j] - elapsed[i] <= params.windowMs; j++) {
      if (x[j] < x[low]) low = j
    }
    if (x[i] - x[low] < params.minDropPx) {
      i += 1
      continue
    }
    // The movement starts at the rightmost point before the low.
    let high = i
    for (let j = i + 1; j < low; j++) if (x[j] >= x[high]) high = j
    const last = sweeps[sweeps.length - 1]
    const tStart = points[high].t
    const settled = tStart - points[0].t >= params.startGraceMs
    if (settled && (!last || tStart - last.tStart >= params.minIntervalMs)) {
      sweeps.push({ tStart, tEnd: points[low].t, dropPx: x[high] - x[low] })
    }
    i = low + 1
  }
  return sweeps
}

/** Typical width of a text line, the scale a return sweep is measured against. */
export function typicalLineWidthPx(lines: readonly LineBox[]): number | null {
  return median(lines.map((line) => line.right - line.left))
}

/** Number of sweeps completed by time `t`: the index of the line being read. */
export function sweepsBefore(sweeps: readonly ReturnSweep[], t: number): number {
  let count = 0
  for (const sweep of sweeps) if ((sweep.tStart + sweep.tEnd) / 2 <= t) count += 1
  return count
}

/**
 * Copy of the fixations with `line` set by counting return sweeps: line 0
 * until the first sweep, line 1 until the second, and so on. Fixations after
 * more sweeps than the text has line changes get null: the count has run past
 * the last line, so the gaze has left the text or a sweep was a false one.
 */
export function assignFixationLinesBySweeps(
  fixations: readonly Fixation[],
  sweeps: readonly ReturnSweep[],
  lineCount: number,
): Fixation[] {
  return fixations.map((f) => {
    const line = sweepsBefore(sweeps, (f.tStart + f.tEnd) / 2)
    return { ...f, line: line < lineCount ? line : null }
  })
}
