// Assigning fixations to text lines by vertical position.

import type { Fixation, LineBox } from '../types.ts'
import { median } from './stats.ts'

/** Typical distance between consecutive line centres, in px. */
export function linePitchPx(lines: readonly LineBox[]): number | null {
  if (lines.length === 0) return null
  if (lines.length === 1) return lines[0].bottom - lines[0].top
  const diffs: number[] = []
  for (let i = 1; i < lines.length; i++) diffs.push(lines[i].centerY - lines[i - 1].centerY)
  return median(diffs)
}

/**
 * Index of the line whose centre is nearest to `y`, or null when even the
 * nearest line is farther than `maxDistPx` (the gaze is off the text).
 */
export function assignLine(y: number, lines: readonly LineBox[], maxDistPx = Infinity): number | null {
  let best: number | null = null
  let bestDist = Infinity
  for (const line of lines) {
    const dist = Math.abs(y - line.centerY)
    if (dist < bestDist) {
      bestDist = dist
      best = line.index
    }
  }
  return bestDist <= maxDistPx ? best : null
}

/** Copy of the fixations with `line` filled in. Default cut-off: one line pitch. */
export function assignFixationLines(
  fixations: readonly Fixation[],
  lines: readonly LineBox[],
  maxDistPx?: number,
): Fixation[] {
  const limit = maxDistPx ?? linePitchPx(lines) ?? Infinity
  return fixations.map((f) => ({ ...f, line: assignLine(f.y, lines, limit) }))
}
