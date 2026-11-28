// Draws a text the way the reader saw it, with what the observer needs on top:
// the line the eyes are on (softly highlighted), the words the voice has read
// (inking in), and the band between the two, which is the eye-voice span.
// Used only on observer surfaces: the reader's own screen never shows this.
//
// The text is laid out with the reading font and size, measured, and scaled to
// the available width. Gaze arrives normalised to the text block (TraceGaze),
// so it lands right whatever the window size.

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { TraceGaze, WordMap } from './timeline.ts'

const FONT_PX = 32

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}
interface Measured {
  width: number
  height: number
  lines: Box[]
  words: Box[]
}

export interface TextStageProps {
  lines: string[]
  map: WordMap
  gaze: TraceGaze | null
  /** Fractional word index the voice has reached; null when there is no voice. */
  voicePos: number | null
  /** Draw the eye-voice band. */
  band: boolean
  /** Small label at the head of the band, e.g. "820 ms". */
  bandLabel?: string | null
  /** Largest scale-up, so short texts do not become huge on a projector. */
  maxScale?: number
  /** Largest height of the text, as a share of the window height. */
  maxHeightFraction?: number
}

function measure(block: HTMLElement): Measured {
  const lines: Box[] = []
  const words: Box[] = []
  block.querySelectorAll<HTMLElement>('[data-line]').forEach((lineEl) => {
    let left = Infinity
    let right = -Infinity
    const top = lineEl.offsetTop
    const bottom = top + lineEl.offsetHeight
    lineEl.querySelectorAll<HTMLElement>('[data-word]').forEach((w) => {
      const l = w.offsetLeft
      const r = l + w.offsetWidth
      words.push({ left: l, right: r, top: w.offsetTop, bottom: w.offsetTop + w.offsetHeight })
      left = Math.min(left, l)
      right = Math.max(right, r)
    })
    lines.push({ left, right, top, bottom })
  })
  return { width: block.offsetWidth, height: block.offsetHeight, lines, words }
}

export function TextStage({ lines, map, gaze, voicePos, band, bandLabel, maxScale = 1.6, maxHeightFraction = 0.5 }: TextStageProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const blockRef = useRef<HTMLDivElement>(null)
  const [m, setM] = useState<Measured | null>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const block = blockRef.current
    const outer = outerRef.current
    if (!block || !outer) return
    const update = () => {
      const measured = measure(block)
      setM(measured)
      const byWidth = measured.width > 0 ? outer.clientWidth / measured.width : 1
      const byHeight = measured.height > 0 ? (window.innerHeight * maxHeightFraction) / measured.height : 1
      setScale(Math.max(0.3, Math.min(maxScale, byWidth, byHeight)))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(outer)
    addEventListener('resize', update)
    void document.fonts?.ready.then(update)
    return () => {
      ro.disconnect()
      removeEventListener('resize', update)
    }
  }, [lines, maxScale, maxHeightFraction])

  const textLeft = m && m.lines.length ? Math.min(...m.lines.map((l) => l.left)) : 0
  const textRight = m && m.lines.length ? Math.max(...m.lines.map((l) => l.right)) : 0

  const gazePoint = (g: TraceGaze | null): { x: number; y: number; line: number | null } | null => {
    if (!m || !g || g.fx === null) return null
    const x = textLeft + Math.min(1.05, Math.max(-0.05, g.fx)) * (textRight - textLeft)
    if (g.line !== null && m.lines[g.line]) {
      const l = m.lines[g.line]
      return { x, y: (l.top + l.bottom) / 2, line: g.line }
    }
    return g.fy === null ? null : { x, y: g.fy * m.height, line: null }
  }
  const gp = gazePoint(gaze)

  // The voice point: the right edge of what has been read aloud.
  let vp: { x: number; line: number } | null = null
  if (m && voicePos !== null && voicePos > 0 && map.words.length && m.words.length === map.words.length) {
    const i = Math.min(map.words.length - 1, Math.floor(voicePos))
    const frac = voicePos >= map.words.length ? 1 : voicePos - i
    const w = m.words[i]
    vp = { x: w.left + frac * (w.right - w.left), line: map.words[i].line }
  }

  // Band segments: from the voice point forward to the gaze point.
  const segs: Box[] = []
  if (band && m && gp && gp.line !== null) {
    const from = vp ?? { x: m.lines[0]?.left ?? 0, line: 0 }
    const ahead = gp.line > from.line || (gp.line === from.line && gp.x > from.x)
    if (ahead) {
      for (let k = from.line; k <= gp.line; k++) {
        const l = m.lines[k]
        const a = k === from.line ? from.x : l.left
        const b = k === gp.line ? gp.x : l.right
        if (b > a) segs.push({ left: a, right: b, top: l.top, bottom: l.bottom })
      }
    }
  }

  const gazeLine = gp?.line ?? null

  return (
    <div ref={outerRef} className="rd-stage">
      <div
        className="rd-stage-inner"
        style={{ width: m ? m.width * scale : undefined, height: m ? m.height * scale : undefined }}
      >
        <div className="rd-stage-scaled" style={{ transform: `scale(${scale})` }}>
          {m && gazeLine !== null && m.lines[gazeLine] && (
            <div
              className="rd-gaze-line"
              style={{
                left: textLeft - 18,
                width: textRight - textLeft + 36,
                top: m.lines[gazeLine].top + 6,
                height: m.lines[gazeLine].bottom - m.lines[gazeLine].top - 12,
              }}
            />
          )}
          {segs.map((s, i) => (
            <div key={i} className="rd-band" style={{ left: s.left, width: s.right - s.left, top: s.bottom - 16 }} />
          ))}
          <div ref={blockRef} className="rd-stage-text" style={{ fontSize: FONT_PX }}>
            {lines.map((line, li) => {
              const first = map.lineFirstWord[li] ?? 0
              const words = line.split(' ').filter(Boolean)
              return (
                <p key={li} className="rd-stage-line" data-line={li}>
                  {words.map((w, j) => {
                    const idx = first + j
                    const ink = voicePos === null ? 1 : Math.max(0, Math.min(1, voicePos - idx))
                    return (
                      <span key={j}>
                        <span data-word className="rd-word" style={{ '--inked': `${(ink * 100).toFixed(1)}%` } as CSSProperties}>
                          {w}
                        </span>
                        {j < words.length - 1 ? ' ' : ''}
                      </span>
                    )
                  })}
                </p>
              )
            })}
          </div>
          {vp && m && m.lines[vp.line] && (
            <div className="rd-voice-caret" style={{ left: vp.x, top: m.lines[vp.line].top + 14, height: m.lines[vp.line].bottom - m.lines[vp.line].top - 28 }} />
          )}
          {gp && (
            <div className={`rd-gaze-dot ${gp.line === null ? 'is-unassigned' : ''}`} style={{ left: gp.x, top: gp.y }}>
              {band && bandLabel && segs.length > 0 && <span className="rd-band-label">{bandLabel}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
