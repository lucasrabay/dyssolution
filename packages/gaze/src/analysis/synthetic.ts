// Synthetic reading data with known ground truth.
//
// Used by the unit tests (does the pipeline recover what we put in?) and by
// the test-mode synthetic provider (so the e2e run has meaningful gaze).

import type { GazeSample, LineBox, Point, TextLayout, WordBox } from '../types.ts'

/** Small seeded PRNG (mulberry32), so tests are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal deviate (Box-Muller). */
export function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-12)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng())
}

export interface GridLayoutOptions {
  nLines: number
  wordsPerLine: number
  left: number
  top: number
  wordWidth: number
  wordGap: number
  /** Distance between line centres. */
  linePitch: number
}

/** A regular grid of word boxes, standing in for a measured DOM layout. */
export function makeGridLayout(o: GridLayoutOptions): TextLayout {
  const lines: LineBox[] = []
  const words: WordBox[] = []
  const wordHeight = o.linePitch * 0.5
  for (let l = 0; l < o.nLines; l++) {
    const top = o.top + l * o.linePitch
    const centerY = top + o.linePitch / 2
    for (let w = 0; w < o.wordsPerLine; w++) {
      const left = o.left + w * (o.wordWidth + o.wordGap)
      words.push({
        index: words.length,
        line: l,
        text: `w${l}_${w}`,
        left,
        right: left + o.wordWidth,
        top: centerY - wordHeight / 2,
        bottom: centerY + wordHeight / 2,
      })
    }
    lines.push({
      index: l,
      left: o.left,
      right: o.left + o.wordsPerLine * o.wordWidth + (o.wordsPerLine - 1) * o.wordGap,
      top,
      bottom: top + o.linePitch,
      centerY,
    })
  }
  return { lines, words }
}

export interface PlannedFixation {
  tStart: number
  tEnd: number
  x: number
  y: number
  line: number
  word: number
}

export interface ScanpathPlan {
  fixations: PlannedFixation[]
  /** Number of within-line leftward jumps that were planned. */
  regressions: number
  returnSweeps: number
}

export interface ScanpathOptions {
  t0?: number
  /** Fixation duration is drawn uniformly from this range (ms). */
  fixationMs: [number, number]
  saccadeMs: number
  returnSweepMs?: number
  /** Chance, after each word, of jumping back before moving on. */
  regressionProb: number
  /**
   * A regression goes back to the nearest earlier word on the line that is at
   * least this far to the left (default 0: the previous word). Real text has
   * short words, and a hop between two of them is too small to be a regression.
   */
  regressionMinPx?: number
  /**
   * Chance of a second fixation on the same word, a little to its right (a
   * refixation: common in slow, effortful decoding). Default 0.
   */
  refixationProb?: number
  /**
   * Extra fixation time per pixel of word width: the word-length effect of
   * effortful letter-by-letter decoding. Default 0.
   */
  msPerPx?: number
}

/**
 * A plausible reading scanpath over a layout: one fixation per word, left to
 * right, line by line, with occasional regressions to an earlier word.
 */
export function planReadingScanpath(layout: TextLayout, rng: () => number, o: ScanpathOptions): ScanpathPlan {
  const fixations: PlannedFixation[] = []
  let regressions = 0
  let returnSweeps = 0
  let t = o.t0 ?? 0

  const fixate = (word: WordBox, lineCenterY: number, at = 0.5) => {
    const duration = o.fixationMs[0] + rng() * (o.fixationMs[1] - o.fixationMs[0]) + (o.msPerPx ?? 0) * (word.right - word.left)
    fixations.push({ tStart: t, tEnd: t + duration, x: word.left + at * (word.right - word.left), y: lineCenterY, line: word.line, word: word.index })
    t += duration
  }

  layout.lines.forEach((line, li) => {
    const words = layout.words.filter((w) => w.line === line.index).sort((a, b) => a.left - b.left)
    if (li > 0 && words.length > 0) {
      t += o.returnSweepMs ?? o.saccadeMs
      returnSweeps += 1
    }
    for (let i = 0; i < words.length; i++) {
      if (i > 0) t += o.saccadeMs
      const refix = o.refixationProb !== undefined && o.refixationProb > 0 && rng() < o.refixationProb
      fixate(words[i], line.centerY, refix ? 0.3 : 0.5)
      if (refix) {
        t += o.saccadeMs
        fixate(words[i], line.centerY, 0.75)
      }
      // Never on the first or last word, so return sweeps stay unambiguous.
      if (i >= 1 && i < words.length - 1 && rng() < o.regressionProb) {
        const from = (words[i].left + words[i].right) / 2
        let back = i - 1
        while (back >= 0 && from - (words[back].left + words[back].right) / 2 < (o.regressionMinPx ?? 0)) back -= 1
        if (back >= 0) {
          t += o.saccadeMs
          fixate(words[back], line.centerY)
          regressions += 1
        }
      }
    }
  })
  return { fixations, regressions, returnSweeps }
}

/** True gaze position at time `t`: on a fixation, or gliding between two. */
export function plannedPositionAt(fixations: readonly PlannedFixation[], t: number): Point | null {
  if (fixations.length === 0 || t < fixations[0].tStart || t > fixations[fixations.length - 1].tEnd) return null
  for (let i = 0; i < fixations.length; i++) {
    const f = fixations[i]
    if (t <= f.tEnd) {
      if (t >= f.tStart) return { x: f.x, y: f.y }
      const prev = fixations[i - 1]
      const k = (t - prev.tEnd) / (f.tStart - prev.tEnd)
      return { x: prev.x + k * (f.x - prev.x), y: prev.y + k * (f.y - prev.y) }
    }
  }
  return null
}

export interface SamplingOptions {
  hz: number
  /** Standard deviation of the Gaussian position noise, per axis (px). */
  noisePx: number
  /** Standard deviation of the frame-time jitter (ms). */
  timeJitterMs?: number
}

/** Sample a planned scanpath like a noisy camera-rate tracker would. */
export function sampleScanpath(
  fixations: readonly PlannedFixation[],
  rng: () => number,
  o: SamplingOptions,
): GazeSample[] {
  const samples: GazeSample[] = []
  if (fixations.length === 0) return samples
  const period = 1000 / o.hz
  const end = fixations[fixations.length - 1].tEnd
  let last = -Infinity
  for (let nominal = fixations[0].tStart; nominal <= end; nominal += period) {
    const t = Math.max(last + 1, nominal + (o.timeJitterMs ?? 0) * gaussian(rng))
    last = t
    const p = plannedPositionAt(fixations, t)
    if (!p) continue
    samples.push({ t, x: p.x + o.noisePx * gaussian(rng), y: p.y + o.noisePx * gaussian(rng) })
  }
  return samples
}
