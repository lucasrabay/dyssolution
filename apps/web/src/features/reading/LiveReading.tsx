// One text being read, live: the session's reading screen, voice activity on
// the side, and the stream to the observer window. The reader's screen shows
// only the text; the space bar (or the "Terminei" button) ends it.

import type { ReadingRecord, ReadingText, TextLayout } from '@dyssolution/gaze'
import { useCallback, useEffect, useRef } from 'react'
import type { Provenance } from '../assessment/types.ts'
import { TextReading, type LiveGaze, type ReadingInfo } from '../session/index.ts'
import type { Vad } from '../../lib/audio/vad.ts'
import { newRunId, type Broadcaster, type TextMessage } from './channel.ts'
import { traceReadingMs, traceSpanMs } from './player.ts'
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
  /** The session's record of this reading (session contract v1); null without a camera. */
  session: ReadingRecord | null
  /** Time on each line from the gaze, when it could be measured. */
  sessionLineTimes: (number | null)[] | null
}

export interface LiveReadingProps {
  text: ReadingText
  kind: 'oral' | 'silent'
  camera: boolean
  voice: LiveVoice | null
  broadcaster: Broadcaster
  meta: Pick<TextMessage, 'title' | 'role' | 'index' | 'count'>
  /**
   * True for a screen that continues the text of the screen before it: it
   * follows with no stop, so no dot is shown before it (decision 0006).
   */
  continuation?: boolean
  onFinish: (f: LiveFinish) => void
  /**
   * No longer called. A reading is not cut short when the gaze is lost: the
   * clock and the voice go on, and `session.gaze` gives the reasons at the end.
   */
  onUnmeasurable?: (reason: string) => void
}

export function LiveReading({ text, kind, camera, voice, broadcaster, meta, continuation = false, onFinish }: LiveReadingProps) {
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

  const finish = useCallback((reading: ReadingRecord, info: ReadingInfo) => {
    if (doneRef.current) return
    doneRef.current = true
    const p = props.current
    const start = startRef.current ?? performance.now()
    // The session's clock: from the text appearing to the space bar going down.
    const durationMs = reading.readingMs
    const voiceSegs = p.voice ? clipSegments(p.voice.vad.segments(), start - p.voice.t0, start - p.voice.t0 + durationMs) : null
    if (p.camera) lastGazeProvenance = info.provenance
    const trace: ReadingTrace = {
      textId: p.text.id,
      lines: p.text.lines,
      kind: p.kind,
      durationMs,
      gaze: p.camera ? gazeRef.current.slice() : null,
      voice: voiceSegs?.map((s) => ({ startMs: Math.round(s.startMs), endMs: Math.round(s.endMs) })) ?? null,
      gazeProvenance: p.camera ? info.provenance : null,
      voiceProvenance: p.voice?.provenance ?? null,
      prerecorded: false,
    }
    p.broadcaster.send({ type: 'end', runId: runRef.current, t: durationMs, readingMs: traceReadingMs(trace), eyeVoiceSpanMs: traceSpanMs(trace) })
    // Without a camera there is no gaze session to report. With one, time per
    // line is given only when the gaze of this reading could be measured.
    p.onFinish({
      trace,
      session: p.camera ? reading : null,
      sessionLineTimes: p.camera && reading.gaze.status === 'measured' ? reading.gaze.measures.lineDwellMs : null,
    })
  }, [])

  // The same reading screen with or without a camera: the dot on the first
  // word, the text, the space bar to finish. Without a calibrated estimator
  // the session records no gaze and says so.
  return (
    <TextReading
      text={text}
      mode={kind === 'oral' ? 'aloud' : 'silent'}
      voice={voice ? { t0: voice.t0, segments: voice.vad.segments } : null}
      startMarker={!continuation}
      onLayout={onLayout}
      onLiveGaze={onLiveGaze}
      onDone={finish}
    />
  )
}
