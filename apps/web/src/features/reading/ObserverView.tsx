// The observer view: the hero of the demo. It shows the text as the reader
// sees it, the line the eyes are on, the words inking in as the voice reaches
// them, and the band between the two. The same view serves the second window
// (live, over BroadcastChannel), the instant replay and the pre-recorded
// playback; only the message source changes.

import { useEffect, useReducer, type ReactNode } from 'react'
import { useClaims } from '../../i18n/claims.ts'
import { fill, useLang } from '../../i18n/index.tsx'
import { SimulatedTag } from '../../ui/components.tsx'
import type { MessageSource } from './channel.ts'
import { formatMs, formatSeconds } from './format.ts'
import { IDLE, observerReduce } from './observerModel.ts'
import { useReadingStrings } from './strings.ts'
import { TextStage } from './TextStage.tsx'

export interface ObserverViewProps {
  source: MessageSource
  /** 'window': the full projector layout; 'overlay': inside the reading tab. */
  variant: 'window' | 'overlay'
  /** Numbers (time, span) on screen. Off for the instant replay a participant may see. */
  showNumbers: boolean
  /** Shown when nothing is playing. */
  idle?: ReactNode
  /** Extra controls in the header (close, replay…). */
  controls?: ReactNode
}

export function ObserverView({ source, variant, showNumbers, idle, controls }: ObserverViewProps) {
  const s = useReadingStrings()
  const claims = useClaims()
  const { lang } = useLang()
  const [state, dispatch] = useReducer(observerReduce, IDLE)

  useEffect(() => source(dispatch), [source])

  const text = state.text
  const oral = text?.kind === 'oral'
  const label = !text
    ? ''
    : text.role === 'aquecimento'
      ? s.warmupLabel
      : text.kind === 'silent'
        ? s.silentLabel
        : fill(s.textOf, { i: text.index + 1, n: text.count })
  const lineCount = state.map?.lineCount ?? 0
  const readingMs = state.ended ? state.ended.readingMs : state.t
  const spanMs = state.ended ? state.ended.eyeVoiceSpanMs : state.spanMs
  const hasGaze = text?.gazeProvenance !== null && text?.gazeProvenance !== undefined

  return (
    <section className={`rd-observer rd-observer-${variant}`} aria-label={s.observerTitle}>
      <header className="rd-obs-head">
        <div className="rd-obs-title">
          <span className="rd-obs-kicker">{s.observerTitle}</span>
          {text && (
            <span className="rd-obs-text">
              {text.title} <span className="rd-obs-sep">·</span> {label}
            </span>
          )}
        </div>
        <div className="rd-obs-tags">
          {text?.prerecorded && <span className="rd-obs-tag">{s.prerecorded}</span>}
          {text?.gazeProvenance === 'simulado' && !text.prerecorded && <span className="rd-obs-tag">{s.gazeSimulated}</span>}
          {text && (text.prerecorded || text.gazeProvenance === 'simulado') && <SimulatedTag />}
          {controls}
        </div>
      </header>

      {!text || !state.map ? (
        <div className="rd-obs-idle">{idle}</div>
      ) : (
        <>
          <div className={`rd-obs-paper ${state.ended ? 'is-ended' : ''}`}>
            <TextStage
              lines={text.lines}
              map={state.map}
              gaze={state.ended ? null : state.gaze}
              voicePos={oral ? (state.voice?.pos ?? 0) : null}
              band={oral && hasGaze && !state.ended}
              bandLabel={showNumbers && state.spanMs !== null ? formatMs(state.spanMs, lang) : null}
              maxScale={variant === 'window' ? 1.7 : 1.15}
            />
          </div>

          <div className="rd-obs-strip" role="status" aria-live="off">
            {showNumbers && (
              <Metric label={state.ended ? s.readingTimeTotal : s.readingTime} sub={s.baseline} value={formatSeconds(readingMs, lang)} strong />
            )}
            {hasGaze && (
              <Metric
                label={s.gazeLine}
                value={!state.ended && state.gaze?.line !== null && state.gaze?.line !== undefined ? `${state.gaze.line + 1} / ${lineCount}` : '–'}
                tone="gaze"
              />
            )}
            {oral && (
              <Metric
                label={s.voiceLine}
                value={state.voiceLine !== null && !state.ended ? `${state.voiceLine + 1} / ${lineCount}` : '–'}
                sub={state.ended ? undefined : state.voice?.speaking ? s.speaking : s.pause}
                tone="voice"
                live={!!state.voice?.speaking && !state.ended}
              />
            )}
            {showNumbers && oral && hasGaze && (
              <Metric label={state.ended ? s.spanMedian : s.span} value={spanMs !== null ? formatMs(spanMs, lang) : '–'} tone="band" />
            )}
          </div>

          <footer className="rd-obs-foot">
            <ul className="rd-legend">
              {hasGaze && <li><i className="rd-key rd-key-gaze" /> {s.legendGaze}</li>}
              {oral && <li><i className="rd-key rd-key-voice" /> {s.legendVoice}</li>}
              {oral && hasGaze && <li><i className="rd-key rd-key-band" /> {s.legendBand}</li>}
            </ul>
            <p className="rd-obs-note">
              {hasGaze && <span>{claims.gazeExplainer} </span>}
              {oral && <span>{s.voiceEstimated}</span>}
            </p>
            {state.ended && <p className="rd-obs-ended">{s.ended}</p>}
          </footer>
        </>
      )}
    </section>
  )
}

function Metric({ label, value, sub, strong, tone, live }: { label: string; value: string; sub?: string; strong?: boolean; tone?: 'gaze' | 'voice' | 'band'; live?: boolean }) {
  return (
    <div className={`rd-metric ${strong ? 'is-strong' : ''} ${tone ? `tone-${tone}` : ''}`}>
      <span className="rd-metric-label">{label}</span>
      <span className="rd-metric-value">{value}</span>
      {sub && (
        <span className="rd-metric-sub">
          {live && <i className="rd-live-dot" aria-hidden="true" />}
          {sub}
        </span>
      )}
    </div>
  )
}
