// Plays finished traces as the same message stream the live reading sends,
// so the observer view, the instant replay and the pre-recorded fallback are
// one piece of UI.

import { createBroadcaster, newRunId, type Listener, type MessageSource, type ObserverMessage, type TextMessage } from './channel.ts'
import { buildWordMap, eyeVoiceSpanMs, frameAt, gazeLineEntries, voiceLineEntries, voiceSpan, type ReadingTrace } from './timeline.ts'

export interface PlayItem {
  trace: ReadingTrace
  title: string
  role: TextMessage['role']
  index: number
  count: number
}

export interface Player {
  source: MessageSource
  /** Resolves when every item has played, or on stop(). */
  done: Promise<void>
  stop: () => void
}

/** Eye-voice span of a finished trace, as the result computes it. */
export function traceSpanMs(trace: ReadingTrace): number | null {
  if (!trace.gaze || !trace.voice || trace.voice.length === 0) return null
  const map = buildWordMap(trace.lines)
  return eyeVoiceSpanMs(gazeLineEntries(trace.gaze, map.lineCount), voiceLineEntries(map, trace.voice))
}

export function traceReadingMs(trace: ReadingTrace): number {
  const span = trace.voice ? voiceSpan(trace.voice) : null
  return span && span.endMs - span.startMs >= 1000 ? span.endMs - span.startMs : trace.durationMs
}

export function playTraces(items: readonly PlayItem[], opts: { speed?: number; broadcast?: boolean; pauseMs?: number } = {}): Player {
  const speed = opts.speed ?? 1
  const pauseMs = opts.pauseMs ?? 1400
  const listeners = new Set<Listener>()
  const out = opts.broadcast ? createBroadcaster() : null
  let lastText: TextMessage | null = null
  let lastEnd: ObserverMessage | null = null
  let raf = 0
  let timer = 0
  let stopped = false
  let finish = () => {}
  const done = new Promise<void>((resolve) => (finish = resolve))

  const emit = (m: ObserverMessage) => {
    if (m.type === 'text') {
      lastText = m
      lastEnd = null
    } else if (m.type === 'end') lastEnd = m
    listeners.forEach((l) => l(m))
    out?.send(m)
  }

  const play = (i: number) => {
    if (stopped) return
    if (i >= items.length) {
      out?.close()
      finish()
      return
    }
    const item = items[i]
    const map = buildWordMap(item.trace.lines)
    const entries = item.trace.voice ? voiceLineEntries(map, item.trace.voice) : undefined
    const runId = newRunId()
    emit({
      type: 'text', runId, textId: item.trace.textId, title: item.title, lines: item.trace.lines, kind: item.trace.kind,
      role: item.role, index: item.index, count: item.count, gazeProvenance: item.trace.gazeProvenance,
      voiceProvenance: item.trace.voiceProvenance, prerecorded: item.trace.prerecorded,
    })
    const start = performance.now()
    const tick = () => {
      if (stopped) return
      const t = (performance.now() - start) * speed
      if (t >= item.trace.durationMs) {
        emit({ type: 'end', runId, t: item.trace.durationMs, readingMs: traceReadingMs(item.trace), eyeVoiceSpanMs: traceSpanMs(item.trace) })
        timer = window.setTimeout(() => play(i + 1), pauseMs)
        return
      }
      const f = frameAt(item.trace, map, t, entries)
      emit({ type: 'frame', runId, t, gaze: f.gaze, voice: f.voice })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }

  const source: MessageSource = (listener) => {
    listeners.add(listener)
    if (lastText) listener(lastText)
    if (lastEnd) listener(lastEnd)
    return () => listeners.delete(listener)
  }

  // Start after subscribers had a chance to attach (same tick as a React effect).
  timer = window.setTimeout(() => play(0), 0)

  return {
    source,
    done,
    stop: () => {
      if (stopped) return
      stopped = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      out?.send({ type: 'idle' })
      out?.close()
      finish()
    },
  }
}
