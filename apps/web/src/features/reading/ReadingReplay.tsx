// The reading replay for the result screen (operator surface): per-line time,
// fixations, return sweeps and lines that could not be assigned, with the
// total reading time always beside the gaze measures. When the trace of the
// text is still in memory, a timeline of eyes and voice per line and the
// animated replay.

import { useMemo, useState } from 'react'
import { useClaims } from '../../i18n/claims.ts'
import { fill, useLang } from '../../i18n/index.tsx'
import { Button, SimulatedTag } from '../../ui/components.tsx'
import type { Provenance, ReadingTextResult } from '../assessment/types.ts'
import { textTitle } from '../texts/index.ts'
import { formatMs, formatNumber, formatSeconds } from './format.ts'
import { InstantReplay } from './Playback.tsx'
import { unassignableLines } from './result.ts'
import { useReadingStrings } from './strings.ts'
import { buildWordMap, gazeLineEntries, voiceLineEntries, voiceSpan, type ReadingTrace } from './timeline.ts'
import { getReadingTrace } from './traceStore.ts'
import './reading.css'

export interface ReadingReplayProps {
  text: ReadingTextResult
  /** Shown in the header; defaults to the text's title. */
  title?: string
  /** Marks the numbers "simulado (demo)" when they are not from a real measurement. */
  provenance?: Provenance
}

export function ReadingReplay({ text, title, provenance }: ReadingReplayProps) {
  const s = useReadingStrings()
  const claims = useClaims()
  const { lang } = useLang()
  const [playing, setPlaying] = useState(false)
  const trace = getReadingTrace(text.textId)
  const session = text.session
  // The gaze numbers exist only when the session could measure them.
  const measured = session?.gaze.status === 'measured' ? session.gaze.measures : null
  const m = measured && session
    ? { fixationCount: measured.fixationCount, meanFixationMs: measured.meanFixationMs, returnSweepCount: session.gazeQuality.lineChangesDetected }
    : null
  const unassigned = new Set(unassignableLines(text))
  const known = text.lineTimesMs.filter((v): v is number => v !== null && v > 0)
  const maxLine = known.length ? Math.max(...known) : 1
  const lines = trace?.lines ?? null
  const simulated = provenance === 'simulado' || trace?.prerecorded || trace?.gazeProvenance === 'simulado'
  const name = title ?? textTitle(text.textId, lang)

  return (
    <section className="rd-replay" aria-label={name}>
      <header className="rd-replay-head">
        <h3 className="rd-replay-title">{name}</h3>
        {simulated && <SimulatedTag />}
      </header>

      <dl className="rd-replay-metrics">
        <div className="rd-rm is-baseline">
          <dt>{s.readingTimeTotal}</dt>
          <dd>{formatSeconds(text.readingMs, lang)}</dd>
          <span className="rd-rm-sub">{s.baseline}</span>
        </div>
        {m && (
          <>
            <div className="rd-rm">
              <dt>{s.fixations}</dt>
              <dd>{formatNumber(m.fixationCount, lang)}</dd>
            </div>
            <div className="rd-rm">
              <dt>{s.meanFixation}</dt>
              <dd>{m.meanFixationMs !== null ? formatMs(m.meanFixationMs, lang) : '–'}</dd>
            </div>
            <div className="rd-rm">
              <dt>{s.returnSweeps}</dt>
              <dd>{fill(s.returnSweepsValue, { found: m.returnSweepCount, expected: Math.max(0, text.lineCount - 1) })}</dd>
            </div>
          </>
        )}
        {text.eyeVoiceSpanMs !== null && (
          <div className="rd-rm">
            <dt>{s.spanMedian}</dt>
            <dd>{formatMs(text.eyeVoiceSpanMs, lang)}</dd>
          </div>
        )}
        {text.wcpm !== null && (
          <div className="rd-rm">
            <dt>{s.wcpm}</dt>
            <dd>{formatNumber(text.wcpm, lang)}</dd>
            <span className="rd-rm-sub">{s.wcpmNote}</span>
          </div>
        )}
      </dl>

      <h4 className="rd-replay-sub">{s.perLine}</h4>
      <ol className="rd-lines">
        {Array.from({ length: text.lineCount }, (_, k) => {
          const v = text.lineTimesMs[k]
          const bad = unassigned.has(k)
          return (
            <li key={k} className={`rd-line-row ${bad ? 'is-unassigned' : ''}`}>
              <span className="rd-line-label">{fill(s.line, { k: k + 1 })}</span>
              {lines && <span className="rd-line-text">{lines[k]}</span>}
              <span className="rd-line-bar" aria-hidden="true">
                <span style={{ width: bad ? '100%' : `${(100 * (v ?? 0)) / maxLine}%` }} />
              </span>
              <span className="rd-line-value">{bad ? s.unassignable : formatSeconds(v ?? 0, lang)}</span>
            </li>
          )
        })}
      </ol>

      {trace && <Timeline trace={trace} />}

      <p className="rd-replay-note">
        {s.gazeNote} {m && claims.gazeExplainer}
      </p>
      {trace ? (
        <Button variant="secondary" onClick={() => setPlaying(true)}>{s.watchAnimation}</Button>
      ) : (
        <p className="rd-replay-note">{s.traceGone}</p>
      )}
      {playing && trace && (
        <InstantReplay items={[{ trace, title: name, role: 'medido', index: 0, count: 1 }]} onClose={() => setPlaying(false)} />
      )}
    </section>
  )
}

/** Two tracks per line: when the eyes were on it, and when the voice was. Ticks mark the return sweeps. */
function Timeline({ trace }: { trace: ReadingTrace }) {
  const s = useReadingStrings()
  const { lang } = useLang()
  const data = useMemo(() => {
    const map = buildWordMap(trace.lines)
    const end = trace.durationMs
    const gaze = trace.gaze ? gazeLineEntries(trace.gaze, map.lineCount) : null
    const voice = trace.voice && trace.voice.length ? voiceLineEntries(map, trace.voice) : null
    const vEnd = trace.voice ? (voiceSpan(trace.voice)?.endMs ?? end) : end
    const spans = (entries: (number | null)[] | null, last: number) =>
      entries?.map((e, k) => {
        if (e === null) return null
        const next = entries.slice(k + 1).find((x): x is number => x !== null) ?? last
        return { a: e, b: Math.max(e, next) }
      }) ?? null
    return { end, gaze: spans(gaze, end), voice: spans(voice, vEnd), lineCount: map.lineCount }
  }, [trace])
  const pct = (t: number) => `${Math.max(0, Math.min(100, (100 * t) / data.end))}%`
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * data.end)
  return (
    <figure className="rd-timeline">
      <figcaption className="rd-replay-sub">{s.timeline}</figcaption>
      <div className="rd-tl-grid">
        {Array.from({ length: data.lineCount }, (_, k) => (
          <div key={k} className="rd-tl-row">
            <span className="rd-tl-label">{fill(s.line, { k: k + 1 })}</span>
            <div className="rd-tl-tracks">
              {data.gaze && (
                <div className="rd-tl-track" title={s.trackGaze}>
                  {data.gaze[k] ? (
                    <span className="rd-tl-span tone-gaze" style={{ left: pct(data.gaze[k]!.a), width: `calc(${pct(data.gaze[k]!.b)} - ${pct(data.gaze[k]!.a)})` }} />
                  ) : (
                    <span className="rd-tl-missing">{s.unassignable}</span>
                  )}
                  {k > 0 && data.gaze[k] && <span className="rd-tl-sweep" style={{ left: pct(data.gaze[k]!.a) }} aria-hidden="true" />}
                </div>
              )}
              {data.voice && (
                <div className="rd-tl-track" title={s.trackVoice}>
                  {data.voice[k] && (
                    <span className="rd-tl-span tone-voice" style={{ left: pct(data.voice[k]!.a), width: `calc(${pct(data.voice[k]!.b)} - ${pct(data.voice[k]!.a)})` }} />
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        <div className="rd-tl-axis" aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={i} style={{ left: pct(t) }}>{formatSeconds(t, lang)}</span>
          ))}
        </div>
      </div>
      <p className="rd-tl-legend">
        {data.gaze && <span><i className="rd-key rd-key-gaze" /> {s.trackGaze}</span>}
        {data.voice && <span><i className="rd-key rd-key-voice" /> {s.trackVoice}</span>}
      </p>
    </figure>
  )
}
