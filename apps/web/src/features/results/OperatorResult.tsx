// The operator's result screen, in the order of docs/ux-brief.md §6:
// level → profile → why → comparison → continuous score → quality and what
// was not measured → next step. Participants never see this screen.

import { useEffect, useMemo, useState } from 'react'
import { fill, useLang } from '../../i18n/index.tsx'
import { useClaims } from '../../i18n/claims.ts'
import { Button, SimulatedTag } from '../../ui/components.tsx'
import type { AssessmentRecord, ModuleId } from '../assessment/types.ts'
import { DEMO_RECORD, DEMO_RECORD_INCONCLUSIVE, DEMO_RECORD_LOW } from './demo.ts'
import { contextLabel, dateLabel, flagText, inUnit, modeLabel, num, participantLine, seconds } from './format.ts'
import { LineTimes, type LineSeries } from './LineTimes.tsx'
import { ReadingReplay } from '../reading/index.ts'
import { LevelCopy, NextSteps, profileTexts, qualityValue, ScoreScale, useReasonText } from './parts.tsx'
import { QrCode } from './QrCode.tsx'
import { Report } from './Report.tsx'
import { publishReport } from './reportStore.ts'
import { scoreRecord, voiceOnlyPossible, withinPerson, type Feature, type Scored } from './scoring.ts'
import { useResultStrings } from './strings.ts'
import { buildPayload, summaryText } from './summary.ts'
import './results.css'

export interface OperatorResultProps {
  record: AssessmentRecord
  onRestart: () => void
  /**
   * Optional: go back into the flow without the camera. Without it,
   * "Continuar só com voz" re-scores the record here, leaving gaze out.
   */
  onContinueVoiceOnly?: () => void
}

const DEMOS: Record<string, AssessmentRecord> = { E: DEMO_RECORD, L: DEMO_RECORD_LOW, I: DEMO_RECORD_INCONCLUSIVE }

/**
 * Demo aid: while a demo record is on screen, Shift+E / Shift+L / Shift+I
 * switch between the elevado, baixo and inconclusivo demos.
 */
function useDemoSwitch(given: AssessmentRecord): AssessmentRecord {
  const [override, setOverride] = useState<AssessmentRecord | null>(null)
  const isDemo = Object.values(DEMOS).includes(given)
  useEffect(() => {
    setOverride(null)
    if (!isDemo) return
    const onKey = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const demo = DEMOS[e.key.toUpperCase()]
      if (demo) setOverride(demo)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [given, isDemo])
  return override ?? given
}

export function OperatorResult({ record: given, onRestart, onContinueVoiceOnly }: OperatorResultProps) {
  const t = useResultStrings()
  const c = useClaims()
  const { lang, setLang } = useLang()
  const record = useDemoSwitch(given)
  const [voiceOnly, setVoiceOnly] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)

  const scored = useMemo(() => scoreRecord(record, { ignoreGaze: voiceOnly }), [record, voiceOnly])
  const canVoiceOnly = useMemo(() => voiceOnlyPossible(record), [record])
  const payload = useMemo(() => buildPayload(record, scored), [record, scored])
  const qrText = useMemo(() => summaryText(payload, t, c, lang), [payload, t, c, lang])

  useEffect(() => {
    publishReport({ payload, text: qrText })
    return () => publishReport(null)
  }, [payload, qrText])

  useEffect(() => {
    setVoiceOnly(false)
    setReportOpen(false)
  }, [record])

  const simulated = Object.values(record.modules).some((m) => m.provenance === 'simulado')
  const reasonText = useReasonText(record, scored)
  const inconclusive = scored.level === 'inconclusivo'

  return (
    <div className="rs-root">
      <div className="rs-screen" hidden={reportOpen}>
        <header className="rs-head">
          <div>
            <h1 className="rs-title">{t.title}</h1>
            <p className="rs-meta">
              {dateLabel(record.startedAt, lang)} · {participantLine(record, t)} · {contextLabel(record, t)} · {modeLabel(record, t)}
            </p>
            {simulated && (
              <p className="rs-meta">
                <SimulatedTag /> {t.simulatedNote}
              </p>
            )}
          </div>
          <Button variant="ghost" className="rs-lang" onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} lang={lang === 'pt' ? 'en' : 'pt'}>
            {t.langToggle}
          </Button>
        </header>

        {/* 1. Level */}
        <section className={`rs-level is-${scored.level}`} aria-label={t.levelSection}>
          <LevelCopy level={scored.level} />
          {voiceOnly && (
            <p className="rs-banner">
              {t.voiceOnlyBanner}{' '}
              <button type="button" className="rs-link" onClick={() => setVoiceOnly(false)}>
                {t.backToInconclusive}
              </button>
            </p>
          )}
          {inconclusive && (
            <>
              <h2 className="rs-h3">{t.reasonsTitle}</h2>
              <ul className="rs-reasons">
                {scored.reasons.map((r) => (
                  <li key={r}>{reasonText(r)}</li>
                ))}
              </ul>
              <p className="rs-muted">{t.retryTips}</p>
              <div className="rs-actions">
                <Button onClick={onRestart}>{c.inconclusiveRetry}</Button>
                {(onContinueVoiceOnly || canVoiceOnly) && (
                  <Button variant="secondary" onClick={() => (onContinueVoiceOnly ? onContinueVoiceOnly() : setVoiceOnly(true))}>
                    {c.inconclusiveVoiceOnly}
                  </Button>
                )}
              </div>
              {!onContinueVoiceOnly && !canVoiceOnly && <p className="rs-muted">{t.voiceOnlyUnavailable}</p>}
            </>
          )}
        </section>

        {!inconclusive && (
          <>
            <ProfileSection scored={scored} />
            <WhySection scored={scored} />
            <CompareSection scored={scored} />
          </>
        )}
        <ScoreSection scored={scored} />
        <QualitySection record={record} scored={scored} />

        {/* 7. Next step */}
        <section className="rs-section" aria-labelledby="rs-next">
          <h2 id="rs-next" className="rs-h2">
            {t.nextSection}
          </h2>
          <div className="rs-next-grid">
            <NextSteps record={record} scored={scored} />
            <div className="rs-next-block rs-report-block">
              <h3>{t.reportTitle}</h3>
              <p>{t.reportText}</p>
              <QrCode text={qrText} label={t.qrAlt} size={148} />
              <div className="rs-actions">
                <Button onClick={() => print()}>{t.print}</Button>
                <Button variant="secondary" onClick={() => setReportOpen(true)}>
                  {t.showReport}
                </Button>
              </div>
            </div>
          </div>
        </section>

        <footer className="rs-foot">
          <p>
            <strong>{c.footer}</strong> {c.notDiagnosis}
          </p>
          <Button variant="secondary" onClick={onRestart}>
            {t.restart}
          </Button>
        </footer>
      </div>

      <Report record={record} scored={scored} qrText={qrText} open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  )
}

function Tag({ f }: { f: { provenance: string } }) {
  return f.provenance === 'simulado' ? <SimulatedTag /> : null
}

// ---------- 2. Profile ----------

function ProfileSection({ scored }: { scored: Scored }) {
  const t = useResultStrings()
  const p = profileTexts(scored.profile, t)
  return (
    <section className="rs-section" aria-labelledby="rs-profile">
      <h2 id="rs-profile" className="rs-h2">
        {t.profileSection}
      </h2>
      <p className="rs-profile">
        <strong>{p.name}.</strong> {p.text}
      </p>
      <p className="rs-muted rs-small">{t.profileNote}</p>
    </section>
  )
}

// ---------- 3. Why ----------

function WhySection({ scored }: { scored: Scored }) {
  const t = useResultStrings()
  const c = useClaims()
  const { lang } = useLang()
  const hasGaze = scored.flags.some((f) => f.domain === 'olhar')
  return (
    <section className="rs-section" aria-labelledby="rs-why">
      <h2 id="rs-why" className="rs-h2">
        {t.whySection}
      </h2>
      {scored.flags.length === 0 ? (
        <p>{t.noFlags}</p>
      ) : (
        <ol className="rs-flags">
          {scored.flags.map((f) => (
            <li key={f.id} className={f.core ? 'is-core' : 'is-support'}>
              <span>{flagText(f, t, lang, scored.referenceYear)}</span> <Tag f={f} />
            </li>
          ))}
        </ol>
      )}
      {hasGaze && <p className="rs-muted rs-small">{c.gazeExplainer}</p>}
      {scored.otherLiteracyLanguage && <p className="rs-muted rs-small">{t.literacyNote}</p>}
    </section>
  )
}

// ---------- 4. Comparison ----------

function CompareSection({ scored }: { scored: Scored }) {
  const t = useResultStrings()
  const c = useClaims()
  const { lang } = useLang()
  const { domains, mean } = withinPerson(scored.features)
  const limit = (f: Feature) => `${f.direction === 'higher-worse' ? '≥' : '≤'} ${inUnit(f.id, f.band.threshold, t, lang)}`
  return (
    <section className="rs-section" aria-labelledby="rs-compare">
      <h2 id="rs-compare" className="rs-h2">
        {t.compareSection}
      </h2>
      <h3 className="rs-h3">{t.withinTitle}</h3>
      <p className="rs-muted rs-small">{t.withinLead}</p>
      <div className="rs-within" role="list">
        <div className="rs-within-axis" aria-hidden="true">
          <span />
          <span className="rs-within-scale">
            <span>{t.easier}</span>
            <span>{t.harder}</span>
          </span>
          <span />
        </div>
        {domains.map((d) => (
          <div key={d.domain} role="listitem" className={`rs-within-row is-${d.standing}`}>
            <span className="rs-within-label">{t[`domain_${d.domain}`]}</span>
            <span className="rs-within-track" aria-hidden="true">
              <span className="rs-within-mean" style={{ left: `${mean * 100}%` }} title={t.withinMean} />
              <span className="rs-within-dot" style={{ left: `${d.severity * 100}%` }} />
            </span>
            <span className="rs-within-standing">{t[`standing_${d.standing}`]}</span>
          </div>
        ))}
        <p className="rs-muted rs-small rs-within-legend">
          <span className="rs-within-mean-key" aria-hidden="true" /> {t.withinMean}
        </p>
      </div>

      <h3 className="rs-h3">{t.bandTitle}</h3>
      <p className="rs-caveat">
        {c.provisionalBand} {scored.features.some((f) => f.provenance === 'simulado') && <SimulatedTag />}
      </p>
      <div className="rs-table-wrap">
        <table className="rs-table">
          <thead>
            <tr>
              <th scope="col">{t.colMeasure}</th>
              <th scope="col">{t.colResult}</th>
              <th scope="col">{t.colReference}</th>
              <th scope="col">{t.colLimit}</th>
              <th scope="col">{t.colSource}</th>
            </tr>
          </thead>
          <tbody>
            {scored.features.map((f) => (
              <tr key={f.id} className={f.flagged ? 'is-flagged' : ''}>
                <th scope="row">{t[`feat_${f.id}`]}</th>
                <td className="rs-num">{inUnit(f.id, f.value, t, lang)}</td>
                <td className="rs-num">~{inUnit(f.id, f.band.reference, t, lang)}</td>
                <td className="rs-num">{limit(f)}</td>
                <td className="rs-small rs-muted">{t[`src_${f.id}`]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

// ---------- 5. Continuous score ----------

function ScoreSection({ scored }: { scored: Scored }) {
  const t = useResultStrings()
  const c = useClaims()
  return (
    <section className="rs-section" aria-labelledby="rs-score">
      <h2 id="rs-score" className="rs-h2">
        {t.scoreSection}: {c.scoreLabel}
      </h2>
      <ScoreScale scored={scored} />
      {scored.score && <p className="rs-muted rs-small">{c.scoreHint}</p>}
    </section>
  )
}

// ---------- 6. Quality and what was not measured ----------

function QualitySection({ record, scored }: { record: AssessmentRecord; scored: Scored }) {
  const t = useResultStrings()
  const c = useClaims()
  const { lang } = useLang()
  const oral = record.modules.oralReading
  const silent = record.modules.silentReading
  const evs = scored.gazeReliable ? scored.features.find((f) => f.id === 'eyeVoiceSpan') : undefined

  const series: LineSeries[] = []
  if (oral)
    oral.texts.forEach((x, i) => {
      if (x.lineTimesMs.length) series.push({ title: fill(t.lineChartOral, { n: i + 1 }), readingMs: x.readingMs, lineTimesMs: x.lineTimesMs })
    })
  if (silent && scored.gaze && silent.text.lineTimesMs.length)
    series.push({ title: t.lineChartSilent, readingMs: silent.text.readingMs, lineTimesMs: silent.text.lineTimesMs })

  const nmReason = (r: string) => t[`nmr_${r.replace('-', '_')}` as 'nmr_missing']
  return (
    <section className="rs-section" aria-labelledby="rs-quality">
      <h2 id="rs-quality" className="rs-h2">
        {t.qualitySection}
      </h2>
      <p className="rs-muted rs-small">{t.qualityLead}</p>
      <div className="rs-quality-grid">
        {scored.quality.map((q) => (
          <div key={q.module} className={`rs-quality is-${q.status}`}>
            <div className="rs-quality-head">
              <h3>{t[`mod_${q.module}`]}</h3>
              <span className={`rs-status is-${q.status}`}>{t[`status_${q.status}`]}</span>
            </div>
            <dl>
              {q.items.map((i) => (
                <div key={i.key} className={`rs-quality-item is-${i.status}`}>
                  <dt>{t[`q_${i.key}`]}</dt>
                  <dd>{qualityValue(i, t, lang)}</dd>
                </div>
              ))}
            </dl>
            <Tag f={q} />
          </div>
        ))}
      </div>

      {(oral || scored.gaze) && (
        <div className="rs-measures">
          {oral && oral.texts.length > 0 && (
            <div className="rs-stat-group">
              <div className="rs-stat is-baseline">
                <span>{fill(t.oralTotal, { n: oral.texts.length })}</span>
                <strong>{seconds(scored.totals.oralReadingMs, lang)}</strong>
              </div>
              {evs && (
                <div className="rs-stat">
                  <span>{t.evsLabel}</span>
                  <strong>
                    {inUnit('eyeVoiceSpan', evs.value, t, lang)}
                    {evs.detail.ms != null && <span className="rs-muted"> ({num(evs.detail.ms, 0, lang)} ms)</span>}
                  </strong>
                </div>
              )}
              <Tag f={oral} />
            </div>
          )}
          {scored.gaze && silent && (
            <div className="rs-stat-group">
              <h3 className="rs-h3">{t.gazeTitle}</h3>
              <div className="rs-stat is-baseline">
                <span>{t.totalTime}</span>
                <strong>{seconds(scored.gaze.readingMs, lang)}</strong>
              </div>
              {scored.gaze.fixationCount !== null && (
                <div className="rs-stat">
                  <span>{t.fixations}</span>
                  <strong>{scored.gaze.fixationCount}</strong>
                </div>
              )}
              {scored.gaze.meanFixationMs !== null && (
                <div className="rs-stat">
                  <span>{t.meanFixation}</span>
                  <strong>{num(scored.gaze.meanFixationMs, 0, lang)} ms</strong>
                </div>
              )}
              {scored.gaze.assignableLinePct !== null && (
                <div className="rs-stat">
                  <span>{t.q_linesPct}</span>
                  <strong>{num(scored.gaze.assignableLinePct, 0, lang)}%</strong>
                </div>
              )}
              <Tag f={silent} />
              <p className="rs-muted rs-small">{c.gazeExplainer}</p>
            </div>
          )}
        </div>
      )}

      {series.length > 0 && (
        <>
          <h3 className="rs-h3">{t.lineChartTitle}</h3>
          {scored.gazeReliable ? (
            <div className="rs-lines">
              {oral?.texts.map((x, i) => (
                <ReadingReplay key={x.textId} text={x} title={fill(t.lineChartOral, { n: i + 1 })} provenance={oral.provenance} />
              ))}
              {silent && <ReadingReplay text={silent.text} title={t.lineChartSilent} provenance={silent.provenance} />}
            </div>
          ) : (
            // Gaze failed its quality gate: time per line only, no gaze measures.
            <LineTimes series={series} />
          )}
        </>
      )}

      <h3 className="rs-h3">{t.notMeasuredTitle}</h3>
      {scored.notMeasured.length === 0 ? (
        <p className="rs-muted">{t.allMeasured}</p>
      ) : (
        <ul className="rs-not-measured">
          {scored.notMeasured.map((n) => (
            <li key={n.module}>
              {t[`nm_${n.module as Exclude<ModuleId, 'environment'>}`]} ({nmReason(n.reason)})
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
