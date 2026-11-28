// One text being read, live: the gaze session (camera) or the voice-only
// stage, voice activity on the side, and the stream to the observer window.
// The reader's screen shows only the text and the "Terminei" button.

import type { ReadingText, TextLayout } from '@dyssolution/gaze'
import type { TextGazeRecord } from '../assessment/types.ts'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Button } from '../../ui/components.tsx'
import type { Provenance } from '../assessment/types.ts'
import { ReadingSession, type LiveGaze } from '../session/index.ts'
import type { Vad } from '../../lib/audio/vad.ts'
import { newRunId, type Broadcaster, type TextMessage } from './channel.ts'
import { traceReadingMs, traceSpanMs } from './player.ts'
import { useReadingStrings } from './strings.ts'
import { buildWordMap, clipSegments, normalizeGaze, voicePosAt, type ReadingTrace, type TraceGaze } from './timeline.ts'

/** Frames to the observer at most this often. */
const FRAME_MS = 33

/**
 * Whether the gaze is real is known only when a session ends. Until the first
 * one does, the observer labels it simulated: the label errs on claiming less.
 */
let lastGazeProvenance: Provenance = 'simulado'

export interface LiveVoice {
  vad: Vad
  /** performance.now() at which the VAD's clock started. */
  t0: number
  /** Syllables per voiced second, for the live voice position. */
  rate: number
  provenance: Provenance
}

export interface LiveFinish {
  trace: ReadingTrace
  session: TextGazeRecord | null
  sessionLineTimes: (number | null)[] | null
}

export interface LiveReadingProps {
  text: ReadingText
  kind: 'oral' | 'silent'
  camera: boolean
  voice: LiveVoice | null
  broadcaster: Broadcaster
  meta: Pick<TextMessage, 'title' | 'role' | 'index' | 'count'>
  onFinish: (f: LiveFinish) => void
  onUnmeasurable: (reason: string) => void
}

export function LiveReading({ text, kind, camera, voice, broadcaster, meta, onFinish, onUnmeasurable }: LiveReadingProps) {
  const startRef = useRef<number | null>(null)
  const layoutRef = useRef<{ layout: TextLayout; block: { width: number; height: number } } | null>(null)
  const gazeRef = useRef<TraceGaze[]>([])
  const runRef = useRef(newRunId())
  const doneRef = useRef(false)
  const props = useRef({ text, kind, camera, voice, broadcaster, meta, onFinish })
  props.current = { text, kind, camera, voice, broadcaster, meta, onFinish }

  const begin = useCallback(() => {
    const p = props.current
    startRef.current = performance.now()
    gazeRef.current = []
    runRef.current = newRunId()
    doneRef.current = false
    p.broadcaster.send({
      type: 'text', runId: runRef.current, textId: p.text.id, lines: p.text.lines, kind: p.kind,
      gazeProvenance: p.camera ? lastGazeProvenance : null, voiceProvenance: p.voice?.provenance ?? null,
      prerecorded: false, ...p.meta,
    })
  }, [])

  const onLayout = useCallback(
    (layout: TextLayout, block: { width: number; height: number }) => {
      layoutRef.current = { layout, block }
      begin()
    },
    [begin],
  )

  const onLiveGaze = useCallback((g: LiveGaze) => {
    const l = layoutRef.current
    if (!l || doneRef.current) return
    gazeRef.current.push(normalizeGaze(g, l.layout, l.block))
  }, [])

  // Stream frames to the observer while the text is up.
  useEffect(() => {
    const map = buildWordMap(text.lines)
    let raf = 0
    let last = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const start = startRef.current
      const now = performance.now()
      if (start === null || doneRef.current || now - last < FRAME_MS) return
      last = now
      const t = now - start
      const v = props.current.voice
      let voiceState: { speaking: boolean; pos: number } | null = null
      if (v) {
        const off = start - v.t0
        const segs = clipSegments(v.vad.segments(), off, off + t)
        voiceState = { speaking: v.vad.speaking(), pos: voicePosAt(map, segs, t, v.rate) }
      }
      const gs = gazeRef.current
      const g = gs.length ? gs[gs.length - 1] : null
      props.current.broadcaster.send({ type: 'frame', runId: runRef.current, t, gaze: g && t - g.t < 200 ? g : null, voice: voiceState })
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text])

  const finish = useCallback((session: TextGazeRecord | null, info: { provenance: Provenance; lineTimesMs: (number | null)[] } | null) => {
    if (doneRef.current) return
    doneRef.current = true
    const p = props.current
    const start = startRef.current ?? performance.now()
    const durationMs = Math.round(performance.now() - start)
    const voiceSegs = p.voice ? clipSegments(p.voice.vad.segments(), start - p.voice.t0, start - p.voice.t0 + durationMs) : null
    if (info) lastGazeProvenance = info.provenance
    const trace: ReadingTrace = {
      textId: p.text.id,
      lines: p.text.lines,
      kind: p.kind,
      durationMs,
      gaze: p.camera ? gazeRef.current.slice() : null,
      voice: voiceSegs?.map((s) => ({ startMs: Math.round(s.startMs), endMs: Math.round(s.endMs) })) ?? null,
      gazeProvenance: p.camera ? (info?.provenance ?? 'simulado') : null,
      voiceProvenance: p.voice?.provenance ?? null,
      prerecorded: false,
    }
    p.broadcaster.send({ type: 'end', runId: runRef.current, t: durationMs, readingMs: traceReadingMs(trace), eyeVoiceSpanMs: traceSpanMs(trace) })
    p.onFinish({ trace, session, sessionLineTimes: info?.lineTimesMs ?? null })
  }, [])

  if (camera) {
    return (
      <ReadingSession
        text={text}
        mode={kind}
        onLayout={onLayout}
        onLiveGaze={onLiveGaze}
        onDone={(record, info) => finish(record, info)}
        onUnmeasurable={(reason) => {
          doneRef.current = true
          onUnmeasurable(reason)
        }}
      />
    )
  }
  return <VoiceReadingStage text={text} onReady={begin} onDone={() => finish(null, null)} />
}

/**
 * The voice-only reading screen: the same fixed layout and classes as the
 * gaze session (features/session), with no camera behind it.
 */
export function VoiceReadingStage({ text, fontPx = 32, onReady, onDone }: { text: ReadingText; fontPx?: number; onReady: () => void; onDone: () => void }) {
  const s = useReadingStrings()
  const ready = useRef(onReady)
  ready.current = onReady
  useLayoutEffect(() => ready.current(), [text])
  return (
    <div className="reading-stage">
      <div className="reading-text" style={{ fontSize: fontPx }}>
        {text.lines.map((line, i) => (
          <p key={i} className="reading-line" data-line={i}>
            {line.split(' ').map((w, j) => (
              <span key={j} className="reading-word" data-word>{w} </span>
            ))}
          </p>
        ))}
      </div>
      <Button onClick={onDone} className="reading-done">{s.finished}</Button>
    </div>
  )
}
