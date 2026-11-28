// The pre-recorded fallback: loads the synthetic session from
// /demo/prerecorded-session.json (same origin; built here if the file is
// missing) and plays it through the observer + replay UI, and to any open
// observer window.

import type { Lang } from '../../i18n/index.tsx'
import type { OralReadingResult } from '../assessment/types.ts'
import { textTitle } from '../texts/index.ts'
import type { Listener, MessageSource } from './channel.ts'
import { buildPrerecorded, isPrerecorded, type PrerecordedSession } from './prerecorded.ts'
import { playTraces, type Player } from './player.ts'
import { textResult } from './result.ts'
import { rememberTrace } from './traceStore.ts'

let cache: Promise<PrerecordedSession> | null = null

export function loadPrerecorded(): Promise<PrerecordedSession> {
  cache ??= fetch(`${import.meta.env.BASE_URL}demo/prerecorded-session.json`)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((v: unknown) => (isPrerecorded(v) ? v : buildPrerecorded()))
    .catch(() => buildPrerecorded())
  return cache
}

export interface PrerecordedPlayback extends Player {
  session: Promise<PrerecordedSession>
}

/**
 * Play the pre-recorded session. By default it also goes to any open observer
 * window; the returned `source` feeds an ObserverView in this tab.
 */
export function playPrerecorded(opts: { speed?: number; broadcast?: boolean; lang?: Lang } = {}): PrerecordedPlayback {
  const listeners = new Map<Listener, () => void>()
  let inner: Player | null = null
  let stopped = false
  const session = loadPrerecorded()
  const done = session.then((sess) => {
    if (stopped) return
    const count = sess.texts.length
    inner = playTraces(
      sess.texts.map(({ trace }, index) => ({ trace, title: textTitle(trace.textId, opts.lang ?? 'pt'), role: 'medido' as const, index, count })),
      { speed: opts.speed, broadcast: opts.broadcast ?? true },
    )
    for (const l of listeners.keys()) listeners.set(l, inner.source(l))
    return inner.done
  })
  const source: MessageSource = (l) => {
    listeners.set(l, inner ? inner.source(l) : () => {})
    return () => {
      listeners.get(l)?.()
      listeners.delete(l)
    }
  }
  return {
    source,
    session,
    done,
    stop: () => {
      stopped = true
      inner?.stop()
    },
  }
}

/** The oral-reading result of the pre-recorded session (simulated), with its traces kept for the replay. */
export function prerecordedOralResult(sess: PrerecordedSession): OralReadingResult {
  const texts = sess.texts.map(({ trace, session }) => {
    rememberTrace(trace)
    return textResult({ trace, session, sessionLineTimes: session.gaze.status === 'measured' ? session.gaze.measures.lineDwellMs : null })
  })
  const durationMs = sess.texts.reduce((sum, { trace }) => sum + trace.durationMs, 0)
  return { provenance: 'simulado', startedAt: sess.startedAt, durationMs, texts }
}
