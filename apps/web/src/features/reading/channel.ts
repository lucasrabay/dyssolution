// The link between the reading tab and the observer window ("Modo
// apresentação"): a BroadcastChannel between windows of the same origin. It is
// in memory only, never touches the network, and carries the text, gaze
// estimates normalised to the text block and the voice state; never audio or
// video (docs/privacy.md).

import type { Provenance } from '../assessment/types.ts'
import type { TraceGaze } from './timeline.ts'

export const CHANNEL_NAME = 'dyssolution.observer'

export interface TextMessage {
  type: 'text'
  /** Changes for every text shown, so a late frame of the previous one is ignored. */
  runId: string
  textId: string
  title: string
  lines: string[]
  kind: 'oral' | 'silent'
  /** 'aquecimento' for the warm-up, else the position in the module. */
  role: 'aquecimento' | 'medido'
  index: number
  count: number
  gazeProvenance: Provenance | null
  voiceProvenance: Provenance | null
  prerecorded: boolean
}

export interface FrameMessage {
  type: 'frame'
  runId: string
  /** ms since the text appeared */
  t: number
  gaze: TraceGaze | null
  voice: { speaking: boolean; pos: number } | null
}

export interface EndMessage {
  type: 'end'
  runId: string
  t: number
  readingMs: number
  eyeVoiceSpanMs: number | null
}

export type ObserverMessage = { type: 'hello' } | { type: 'idle' } | TextMessage | FrameMessage | EndMessage

export type Listener = (m: ObserverMessage) => void
/** Subscribe to a stream of observer messages; returns the unsubscribe. */
export type MessageSource = (listener: Listener) => () => void

function channel(): BroadcastChannel | null {
  return typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANNEL_NAME)
}

/** Messages from the reading tab, for the observer window. Says hello so a running text is re-sent. */
export const channelSource: MessageSource = (listener) => {
  const ch = channel()
  if (!ch) return () => {}
  ch.onmessage = (e: MessageEvent<ObserverMessage>) => listener(e.data)
  ch.postMessage({ type: 'hello' } satisfies ObserverMessage)
  return () => ch.close()
}

export interface Broadcaster {
  send: (m: ObserverMessage) => void
  close: () => void
}

/** The reading tab's side: sends messages, and re-sends the current text when an observer says hello. */
export function createBroadcaster(): Broadcaster {
  const ch = channel()
  let current: TextMessage | null = null
  let ended: EndMessage | null = null
  let closed = false
  if (ch) {
    ch.onmessage = (e: MessageEvent<ObserverMessage>) => {
      if (e.data.type !== 'hello' || !current) return
      ch.postMessage(current)
      if (ended) ch.postMessage(ended)
    }
  }
  return {
    send: (m) => {
      if (closed) return
      if (m.type === 'text') {
        current = m
        ended = null
      } else if (m.type === 'end') ended = m
      else if (m.type === 'idle') {
        current = null
        ended = null
      }
      ch?.postMessage(m)
    },
    close: () => {
      if (closed) return
      closed = true
      ch?.close()
    },
  }
}

/**
 * Open the observer view in a second window, for a projector. Call it from a
 * user gesture (a click or a key press) or the browser blocks the window.
 */
export function openObserverWindow(): Window | null {
  const url = `${location.pathname}${location.search}#/observer`
  return window.open(url, 'dyssolution-observer', 'popup=yes,width=1280,height=800')
}

let runCounter = 0
export function newRunId(): string {
  runCounter += 1
  return `${Date.now().toString(36)}-${runCounter}`
}
