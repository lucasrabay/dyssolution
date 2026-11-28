import type { LineBox, TextLayout, WordBox } from '@dyssolution/gaze'

/** Word and line boxes of a rendered text block, relative to the block's top-left. */
export function measureLayout(block: HTMLElement): TextLayout {
  const origin = block.getBoundingClientRect()
  const lines: LineBox[] = []
  const words: WordBox[] = []
  block.querySelectorAll<HTMLElement>('[data-line]').forEach((lineEl, li) => {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
    lineEl.querySelectorAll<HTMLElement>('[data-word]').forEach((w) => {
      const r = w.getBoundingClientRect()
      const box = { left: r.left - origin.left, right: r.right - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top }
      words.push({ ...box, index: words.length, line: li, text: w.textContent?.trim() ?? '' })
      left = Math.min(left, box.left); right = Math.max(right, box.right)
      top = Math.min(top, box.top); bottom = Math.max(bottom, box.bottom)
    })
    lines.push({ index: li, left, right, top, bottom, centerY: (top + bottom) / 2 })
  })
  return { lines, words }
}
