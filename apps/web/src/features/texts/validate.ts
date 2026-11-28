// Checks a ReadingText against the limits the gaze analysis needs.
//
// The analysis gives each fixation a line by counting the eyes' jumps back to
// the start of the next line (research/findings/prototype-sessions.md), so a
// text must have few lines, fixed breaks, and lines of similar width: a short
// line makes a short return sweep that the counting can miss. Width is
// estimated by character count, a proxy that holds for one ordinary
// proportional font and the same letter case on every line.

import type { ReadingText } from '@dyssolution/gaze'

export interface TextLimits {
  minLines: number
  maxLines: number
  /** Longest line, in characters. */
  maxChars: number
  /** Shortest line divided by the longest, by character count. */
  minWidthRatio: number
  /** Fewest words on a line. */
  minWordsPerLine: number
}

/** 3 to 5 lines per screen (CLAUDE.md, docs/ux-brief.md §4). */
export const DEFAULT_LIMITS: TextLimits = {
  minLines: 3,
  maxLines: 5,
  maxChars: 44,
  minWidthRatio: 0.75,
  minWordsPerLine: 2,
}

export interface TextCheck {
  ok: boolean
  problems: string[]
  /** Character count of each line. */
  lineChars: number[]
  /** Shortest over longest line; 1 when there are no lines. */
  widthRatio: number
}

export function validateText(text: ReadingText, limits: Partial<TextLimits> = {}): TextCheck {
  const l = { ...DEFAULT_LIMITS, ...limits }
  const problems: string[] = []
  const lines = text.lines
  if (lines.length < l.minLines || lines.length > l.maxLines) {
    problems.push(`${lines.length} lines, expected ${l.minLines} to ${l.maxLines}`)
  }
  lines.forEach((line, i) => {
    if (line.trim() !== line) problems.push(`line ${i + 1} has leading or trailing spaces`)
    if (/\s{2,}/.test(line)) problems.push(`line ${i + 1} has repeated spaces`)
    if (/[\t\n\r]/.test(line)) problems.push(`line ${i + 1} has a tab or line break`)
    const words = line.split(' ').filter(Boolean).length
    if (words < l.minWordsPerLine) problems.push(`line ${i + 1} has ${words} word(s), expected at least ${l.minWordsPerLine}`)
    if (line.length > l.maxChars) problems.push(`line ${i + 1} has ${line.length} characters, more than ${l.maxChars}`)
  })
  const lineChars = lines.map((s) => s.length)
  const longest = lineChars.length ? Math.max(...lineChars) : 0
  const shortest = lineChars.length ? Math.min(...lineChars) : 0
  const widthRatio = longest > 0 ? shortest / longest : 1
  if (widthRatio < l.minWidthRatio) {
    problems.push(`line widths spread too much: shortest/longest = ${widthRatio.toFixed(2)}, expected at least ${l.minWidthRatio}`)
  }
  return { ok: problems.length === 0, problems, lineChars, widthRatio }
}

/** Words of a text, split on spaces, in reading order. */
export function textWords(text: ReadingText): string[] {
  return text.lines.flatMap((line) => line.split(' ').filter(Boolean))
}
