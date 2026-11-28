// Time spent on each line of a reading, from the analysed recording. Pure.

import type { Fixation } from '../types.ts'
import type { ReturnSweep } from '../analysis/sweeps.ts'

/**
 * Time per line. When the recording shows exactly one return sweep per line
 * change, a line lasts from the previous sweep (or the start) to the next one
 * (or the end): the most direct reading of the counting method. Otherwise the
 * sweeps cannot be trusted line by line, and each line gets the span of the
 * fixations assigned to it, or null when it has none ("não atribuível").
 */
export function lineTimesMs(
  lineCount: number,
  sweeps: readonly ReturnSweep[],
  fixations: readonly Fixation[],
  startT: number,
  endT: number,
): (number | null)[] {
  if (lineCount <= 0) return []
  if (sweeps.length === lineCount - 1) {
    const bounds = [startT, ...sweeps.map((s) => (s.tStart + s.tEnd) / 2), endT]
    return Array.from({ length: lineCount }, (_, i) => Math.max(0, bounds[i + 1] - bounds[i]))
  }
  return Array.from({ length: lineCount }, (_, i) => {
    const on = fixations.filter((f) => f.line === i)
    if (on.length === 0) return null
    return Math.max(...on.map((f) => f.tEnd)) - Math.min(...on.map((f) => f.tStart))
  })
}

/** Share of lines with a time, percent. */
export function assignableLinePct(times: readonly (number | null)[]): number | null {
  if (times.length === 0) return null
  return (100 * times.filter((t) => t !== null).length) / times.length
}
