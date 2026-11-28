// The fixed reading layout, measured from the page. The classes are the
// .reading-* rules in ui/styles.css; the text is always laid out by them, so
// the dot check and the reading see the same lines.

import type { LineBox, ReadingText, TextLayout, WordBox } from '@dyssolution/gaze'

/** Font size of the reading layout, px (docs/ux-brief.md: 24 pt or more). */
export const READING_FONT_PX = 32

/**
 * Lines as narrow as any reader gets (the youngest band's texts are about 20
 * characters wide). The dot check uses it when it is not told which text will
 * be read: a short line makes a short return sweep, the hardest case to count.
 */
export const DOT_CHECK_PROBE: ReadingText = {
  id: 'dot-check-probe',
  language: 'pt-BR',
  origin: 'authored',
  lines: ['a casa azul fica ali', 'o gato sobe no muro', 'a bola rola na rua', 'o sol nasce bem cedo'],
}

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

/** The same layout moved by (dx, dy): from block coordinates to the viewport's, say. */
export function shiftLayout(layout: TextLayout, dx: number, dy: number): TextLayout {
  const move = <B extends { left: number; right: number; top: number; bottom: number }>(b: B): B => ({
    ...b,
    left: b.left + dx,
    right: b.right + dx,
    top: b.top + dy,
    bottom: b.bottom + dy,
  })
  return {
    lines: layout.lines.map((l) => ({ ...move(l), centerY: l.centerY + dy })),
    words: layout.words.map(move),
  }
}

/** Longest time to wait for a font before measuring with whatever is there. */
const FONT_WAIT_MS = 3000

/**
 * Resolves when the font this element is set in has loaded. `document.fonts.ready`
 * alone is not enough: it can resolve before a font that no earlier screen
 * used has even been requested, and the boxes measured then are the fallback
 * font's.
 */
export async function whenFontsReady(el: HTMLElement): Promise<void> {
  if (!document.fonts) return
  const cs = getComputedStyle(el)
  const loaded = document.fonts
    .load(`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, el.textContent ?? '')
    .then(() => document.fonts.ready)
    .catch(() => undefined)
  await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))])
}

/**
 * Where the words of a text fall on this screen, in viewport coordinates,
 * without showing it: the text is laid out invisibly with the reading classes,
 * measured and removed. The markup mirrors ReadingStage.tsx.
 */
export async function measureTextInPlace(text: ReadingText, fontPx = READING_FONT_PX): Promise<TextLayout> {
  const stage = document.createElement('div')
  stage.className = 'reading-stage'
  stage.setAttribute('aria-hidden', 'true')
  Object.assign(stage.style, { position: 'fixed', inset: '0', visibility: 'hidden', pointerEvents: 'none' })
  const block = document.createElement('div')
  block.className = 'reading-text'
  block.style.fontSize = `${fontPx}px`
  for (const [i, line] of text.lines.entries()) {
    const p = document.createElement('p')
    p.className = 'reading-line'
    p.dataset.line = String(i)
    for (const word of line.split(' ')) {
      const span = document.createElement('span')
      span.className = 'reading-word'
      span.dataset.word = ''
      span.textContent = `${word} `
      p.appendChild(span)
    }
    block.appendChild(p)
  }
  stage.appendChild(block)
  document.body.appendChild(stage)
  try {
    await whenFontsReady(block)
    const origin = block.getBoundingClientRect()
    return shiftLayout(measureLayout(block), origin.left, origin.top)
  } finally {
    stage.remove()
  }
}
