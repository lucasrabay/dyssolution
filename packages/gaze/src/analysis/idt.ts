// I-DT: dispersion-threshold fixation identification (Salvucci & Goldberg,
// ETRA 2000).
//
// A fixation is a run of samples that stays inside a small spatial window for
// long enough. Velocity-based detection (I-VT) needs a clean velocity signal,
// which noisy ~30 Hz webcam data does not give; dispersion over a window is
// more forgiving.
//
// One refinement over the textbook algorithm ("head trim"): at 30 Hz a saccade
// lasts about one frame, so a fixation window often starts with a sample that
// was taken mid-flight, or that the smoothing filter has not yet pulled all
// the way to the new position. Such a sample uses up most of the dispersion
// budget and the fixation would be cut short a few frames later. When a new
// sample that lies near the middle of the window breaks the limit, the first
// sample(s) of the window are dropped instead (up to `maxHeadTrimMs` per
// fixation).

import type { Fixation } from '../types.ts'

export interface TimedPoint {
  t: number
  x: number
  y: number
}

export interface IdtParams {
  /** Maximum (max x - min x) + (max y - min y) of a fixation window, in px. */
  dispersionPx: number
  minDurationMs: number
  /** Two consecutive samples farther apart in time than this cannot share a fixation. */
  maxGapMs: number
  /** Most that may be dropped from the start of a fixation. 0 = textbook I-DT. */
  maxHeadTrimMs?: number
}

/** (max x - min x) + (max y - min y) over points[from..to]. */
function dispersion(points: readonly TimedPoint[], from: number, to: number): number {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (let k = from; k <= to; k++) {
    const p = points[k]
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  return maxX - minX + (maxY - minY)
}

/**
 * Detect fixations in valid, time-ordered points. Returned fixations have
 * `line: null`; line assignment is a separate step.
 */
export function detectFixationsIDT(points: readonly TimedPoint[], params: IdtParams): Fixation[] {
  const { dispersionPx, minDurationMs, maxGapMs } = params
  const maxHeadTrimMs = params.maxHeadTrimMs ?? 0
  const fixations: Fixation[] = []
  const n = points.length
  let i = 0

  while (i < n) {
    // Shortest window [i, j] that spans the minimum duration with no long gap.
    let j = i
    let blocked = false
    while (points[j].t - points[i].t < minDurationMs) {
      if (j + 1 >= n || points[j + 1].t - points[j].t > maxGapMs) {
        blocked = true
        break
      }
      j += 1
    }
    if (blocked) {
      // No window starting in [i, j] can reach the minimum duration.
      if (j + 1 >= n) break
      i = j + 1
      continue
    }
    if (dispersion(points, i, j) > dispersionPx) {
      i += 1
      continue
    }

    // Grow the window while it stays under the threshold. [okI, okJ] is the
    // latest window known to span the minimum duration; it is what gets
    // reported if a head trim leaves a window that never grows long enough.
    const firstStart = points[i].t
    let okI = i
    let okJ = j
    while (j + 1 < n && points[j + 1].t - points[j].t <= maxGapMs) {
      if (dispersion(points, i, j + 1) > dispersionPx) {
        // The next sample does not fit. If it sits near the middle of the
        // window, the misfit comes from the window's first sample(s), not from
        // the eye leaving: retry without them. A sample far from the middle is
        // the start of the next saccade and ends the fixation.
        const next = points[j + 1]
        let cx = 0
        let cy = 0
        for (let k = i; k <= j; k++) {
          cx += points[k].x
          cy += points[k].y
        }
        cx /= j - i + 1
        cy /= j - i + 1
        if (Math.abs(next.x - cx) + Math.abs(next.y - cy) > dispersionPx / 2) break

        let start = i
        let fits = false
        while (start + 1 <= j && points[start + 1].t - firstStart <= maxHeadTrimMs) {
          start += 1
          if (dispersion(points, start, j + 1) <= dispersionPx) {
            fits = true
            break
          }
        }
        if (!fits) break
        i = start
      }
      j += 1
      if (points[j].t - points[i].t >= minDurationMs) {
        okI = i
        okJ = j
      }
    }
    i = okI
    j = okJ

    let sumX = 0
    let sumY = 0
    for (let k = i; k <= j; k++) {
      sumX += points[k].x
      sumY += points[k].y
    }
    const count = j - i + 1
    fixations.push({
      index: fixations.length,
      tStart: points[i].t,
      tEnd: points[j].t,
      duration: points[j].t - points[i].t,
      x: sumX / count,
      y: sumY / count,
      n: count,
      line: null,
    })
    i = j + 1
  }

  return fixations
}
