// Path of the moving target: one pause per word position of a text layout,
// left to right, line by line. Jumps are instantaneous, like the eye's own
// saccades, and steps are contiguous in time.

import type { TargetStep, TextLayout } from '../types.ts'

export interface TargetPathOptions {
  t0: number
  pauseMs: number
  /** Extra time on the first word of each line, after the long return sweep. */
  lineStartExtraMs: number
}

export function buildTargetSteps(layout: TextLayout, o: TargetPathOptions): TargetStep[] {
  const steps: TargetStep[] = []
  let t = o.t0
  for (const line of layout.lines) {
    const words = layout.words.filter((w) => w.line === line.index).sort((a, b) => a.left - b.left)
    words.forEach((word, i) => {
      const duration = o.pauseMs + (i === 0 ? o.lineStartExtraMs : 0)
      steps.push({ tOn: t, tOff: t + duration, x: (word.left + word.right) / 2, y: line.centerY, line: line.index, word: word.index })
      t += duration
    })
  }
  return steps
}
