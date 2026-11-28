// Where the calibration, validation and dot-check targets go. Pure: no DOM.

import type { LineBox, Point, TextLayout, WordBox } from '../types.ts'

/** 9 calibration points, as fractions of the viewport, in a snake order (short moves). */
export const CALIBRATION_POINTS: readonly Point[] = [
  { x: 0.08, y: 0.1 },
  { x: 0.5, y: 0.1 },
  { x: 0.92, y: 0.1 },
  { x: 0.92, y: 0.5 },
  { x: 0.5, y: 0.5 },
  { x: 0.08, y: 0.5 },
  { x: 0.08, y: 0.9 },
  { x: 0.5, y: 0.9 },
  { x: 0.92, y: 0.9 },
]

/** 5 validation points, away from the calibration points so the error is not flattered. */
export const VALIDATION_POINTS: readonly Point[] = [
  { x: 0.5, y: 0.5 },
  { x: 0.28, y: 0.3 },
  { x: 0.72, y: 0.3 },
  { x: 0.72, y: 0.72 },
  { x: 0.28, y: 0.72 },
]

export function toViewport(p: Point, width: number, height: number): Point {
  return { x: p.x * width, y: p.y * height }
}

export interface DotCheckOptions {
  width: number
  height: number
  lines: number
  wordsPerLine: number
  /** Distance between line centres, px: the reading layout's line pitch. */
  linePitch: number
  /** Width of the text column, px. */
  columnWidth: number
}

/**
 * A text-like grid centred in the viewport, for the moving dot: the dot steps
 * across it word by word, so the true line is known at every moment.
 */
export function dotCheckLayout(o: DotCheckOptions): TextLayout {
  const left = Math.max(0, (o.width - o.columnWidth) / 2)
  const top = Math.max(0, (o.height - o.lines * o.linePitch) / 2)
  const slot = o.columnWidth / o.wordsPerLine
  const wordWidth = slot * 0.7
  const lines: LineBox[] = []
  const words: WordBox[] = []
  for (let l = 0; l < o.lines; l++) {
    const lineTop = top + l * o.linePitch
    const centerY = lineTop + o.linePitch / 2
    for (let w = 0; w < o.wordsPerLine; w++) {
      const wl = left + w * slot + (slot - wordWidth) / 2
      words.push({ index: words.length, line: l, text: '', left: wl, right: wl + wordWidth, top: centerY - 12, bottom: centerY + 12 })
    }
    lines.push({ index: l, left: left + (slot - wordWidth) / 2, right: left + o.columnWidth - (slot - wordWidth) / 2, top: lineTop, bottom: lineTop + o.linePitch, centerY })
  }
  return { lines, words }
}
