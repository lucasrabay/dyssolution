// State of the observer view, built from the message stream. Pure, so the
// window, the instant replay and the pre-recorded playback share it.

import type { ObserverMessage, TextMessage } from './channel.ts'
import {
  buildWordMap,
  latestSpanMs,
  spanTracker,
  trackGaze,
  trackVoice,
  wordPosToLine,
  type SpanTracker,
  type TraceGaze,
  type WordMap,
} from './timeline.ts'

export interface ObserverState {
  text: TextMessage | null
  map: WordMap | null
  t: number
  gaze: TraceGaze | null
  voice: { speaking: boolean; pos: number } | null
  voiceLine: number | null
  tracker: SpanTracker | null
  /** Lag on the latest line both signals reached. */
  spanMs: number | null
  ended: { readingMs: number; eyeVoiceSpanMs: number | null } | null
}

export const IDLE: ObserverState = {
  text: null, map: null, t: 0, gaze: null, voice: null, voiceLine: null, tracker: null, spanMs: null, ended: null,
}

export function observerReduce(state: ObserverState, m: ObserverMessage): ObserverState {
  switch (m.type) {
    case 'hello':
      return state
    case 'idle':
      return IDLE
    case 'text': {
      const map = buildWordMap(m.lines)
      return { ...IDLE, text: m, map, tracker: spanTracker(map.lineCount) }
    }
    case 'frame': {
      if (!state.text || m.runId !== state.text.runId || !state.map || !state.tracker || state.ended) return state
      if (m.gaze) trackGaze(state.tracker, m.t, m.gaze.line)
      let voiceLine = state.voiceLine
      if (m.voice && m.voice.pos > 0) {
        voiceLine = wordPosToLine(state.map, m.voice.pos)
        trackVoice(state.tracker, m.t, voiceLine)
      }
      return {
        ...state,
        t: m.t,
        gaze: m.gaze ?? (state.gaze && m.t - state.gaze.t < 200 ? state.gaze : null),
        voice: m.voice,
        voiceLine,
        spanMs: latestSpanMs(state.tracker),
      }
    }
    case 'end':
      if (!state.text || m.runId !== state.text.runId) return state
      return {
        ...state,
        t: m.t,
        voice: state.voice && state.map ? { speaking: false, pos: state.map.words.length } : state.voice,
        ended: { readingMs: m.readingMs, eyeVoiceSpanMs: m.eyeVoiceSpanMs },
      }
  }
}
