// Time per line as a simple bar chart, drawn from lineTimesMs.
// TODO: swap in the reading feature's ReadingReplay (fixations, return
// sweeps, "não atribuível" lines over the text) once it is exported.

import { fill, useLang } from '../../i18n/index.tsx'
import { num, seconds } from './format.ts'
import { useResultStrings } from './strings.ts'

export interface LineSeries {
  title: string
  readingMs: number
  lineTimesMs: (number | null)[]
}

export function LineTimes({ series }: { series: LineSeries[] }) {
  const t = useResultStrings()
  const { lang } = useLang()
  const max = Math.max(1, ...series.flatMap((s) => s.lineTimesMs.map((x) => x ?? 0)))
  return (
    <div className="rs-lines">
      {series.map((s) => (
        <figure key={s.title} className="rs-lines-chart">
          <figcaption>
            <span>{s.title}</span>
            <span className="rs-muted">
              {t.totalTime}: <strong>{seconds(s.readingMs, lang)}</strong>
            </span>
          </figcaption>
          <ol className="rs-lines-bars">
            {s.lineTimesMs.map((ms, i) => {
              const label = fill(t.lineLabel, { n: i + 1 })
              return (
                <li key={i} className="rs-lines-row">
                  <span className="rs-lines-label">{label}</span>
                  <span className="rs-lines-track">
                    {ms === null ? (
                      <span className="rs-lines-bar is-unassigned" style={{ width: '100%' }} />
                    ) : (
                      <span className="rs-lines-bar" style={{ width: `${(ms / max) * 100}%` }} />
                    )}
                  </span>
                  <span className="rs-lines-value">{ms === null ? t.unassignable : `${num(ms / 1000, 1, lang)} s`}</span>
                </li>
              )
            })}
          </ol>
        </figure>
      ))}
    </div>
  )
}
