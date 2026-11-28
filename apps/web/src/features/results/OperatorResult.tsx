// The result screen, kept clean on purpose: what this reading showed, in plain
// words, and what to do now. Every technical detail (measures, references,
// times per line, measurement quality, referral wording) goes in the PDF
// report. Wording follows decision 0007 (i18n/claims.ts): indicators, never a
// level or a score. Participants never see this screen.

import { useEffect, useMemo, useState } from 'react'
import { useLang } from '../../i18n/index.tsx'
import { useClaims } from '../../i18n/claims.ts'
import { Button, SimulatedTag } from '../../ui/components.tsx'
import type { AssessmentRecord } from '../assessment/types.ts'
import { DEMO_RECORD, DEMO_RECORD_INCONCLUSIVE, DEMO_RECORD_LOW } from './demo.ts'
import { dateLabel, participantLine } from './format.ts'
import { outcomeOf } from './outcome.ts'
import { reasonText } from './parts.ts'
import { reportContent } from './pdfContent.ts'
import { publishReport } from './reportStore.ts'
import { scoreRecord, voiceOnlyPossible } from './scoring.ts'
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
 * switch between the demo with indicators, without, and not measurable.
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

type PdfState = 'idle' | 'busy' | 'error'

export function OperatorResult({ record: given, onRestart, onContinueVoiceOnly }: OperatorResultProps) {
  const t = useResultStrings()
  const c = useClaims()
  const { lang, setLang } = useLang()
  const record = useDemoSwitch(given)
  const [voiceOnly, setVoiceOnly] = useState(false)
  const [pdf, setPdf] = useState<PdfState>('idle')

  const scored = useMemo(() => scoreRecord(record, { ignoreGaze: voiceOnly }), [record, voiceOnly])
  const outcome = useMemo(() => outcomeOf(scored), [scored])
  const canVoiceOnly = useMemo(() => voiceOnlyPossible(record), [record])
  const payload = useMemo(() => buildPayload(record, scored), [record, scored])
  const qrText = useMemo(() => summaryText(payload, t, c, lang), [payload, t, c, lang])

  useEffect(() => {
    publishReport({ payload, text: qrText })
    return () => publishReport(null)
  }, [payload, qrText])

  useEffect(() => {
    setVoiceOnly(false)
    setPdf('idle')
  }, [record])

  const simulated = Object.values(record.modules).some((m) => m.provenance === 'simulado')

  const downloadPdf = async () => {
    setPdf('busy')
    try {
      const { downloadReportPdf } = await import('./pdfReport.ts')
      const content = reportContent(record, scored, t, c, lang)
      await downloadReportPdf(content, qrText, `${t.pdfFile}-${record.startedAt.slice(0, 10)}`)
      setPdf('idle')
    } catch (err) {
      console.error(err)
      setPdf('error')
    }
  }

  return (
    <div className="rs-root rs-clean" data-enter="off">
      <header className="rs-head">
        <div>
          <p className="rs-kicker">{c.productKind}</p>
          <h1 className="rs-title">{t.screenTitle}</h1>
          <p className="rs-meta">
            {dateLabel(record.startedAt, lang)} · {participantLine(record, t)}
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

      <section className={`rs-outcome is-${outcome.kind}`} aria-live="polite">
        {outcome.kind === 'unmeasurable' && (
          <>
            <p className="rs-outcome-head">{c.unmeasurableHeadline}</p>
            <ul className="rs-reasons">
              {outcome.reasons.map((r) => (
                <li key={r}>{reasonText(r, record, t, lang)}</li>
              ))}
            </ul>
            <p className="rs-muted">{t.retryTips}</p>
            <div className="rs-actions">
              <Button onClick={onRestart}>{c.retry}</Button>
              {(onContinueVoiceOnly || canVoiceOnly) && (
                <Button variant="secondary" onClick={() => (onContinueVoiceOnly ? onContinueVoiceOnly() : setVoiceOnly(true))}>
                  {c.voiceOnly}
                </Button>
              )}
            </div>
          </>
        )}

        {outcome.kind === 'indicators' && (
          <>
            <p className="rs-outcome-head">{c.indicatorsHeadline}</p>
            {outcome.indicators.length >= 2 && <p className="rs-outcome-agree">{c.severalAgree}</p>}
            <h2 className="rs-outcome-label">{t.indicatorsTitle}</h2>
            <ul className="rs-indicators">
              {outcome.indicators.map((f) => (
                <li key={f.id}>{t[`ind_${f.id as 'wcpm' | 'silentWpm'}`]}</li>
              ))}
            </ul>
            <p className="rs-outcome-sub">{c.causesSub}</p>
          </>
        )}

        {outcome.kind === 'none' && (
          <>
            <p className="rs-outcome-head">{c.noneHeadline}</p>
            <p className="rs-outcome-sub">{c.noneSub}</p>
          </>
        )}

        {voiceOnly && (
          <p className="rs-banner">
            {t.voiceOnlyBanner}{' '}
            <button type="button" className="rs-link" onClick={() => setVoiceOnly(false)}>
              {t.backToInconclusive}
            </button>
          </p>
        )}
      </section>

      {outcome.kind !== 'unmeasurable' && (
        <section className="rs-next-clean" aria-labelledby="rs-next">
          <h2 id="rs-next" className="rs-outcome-label">
            {t.nextTitle}
          </h2>
          <p>{outcome.kind === 'indicators' ? c.recommendation : c.noneSub}</p>
        </section>
      )}

      <section className="rs-pdf" aria-labelledby="rs-pdf">
        <div>
          <h2 id="rs-pdf" className="rs-outcome-label">
            {t.reportTitle}
          </h2>
          <p className="rs-muted">{t.pdfHint}</p>
          {pdf === 'error' && (
            <p className="rs-error" role="alert">
              {t.pdfError}
            </p>
          )}
        </div>
        <Button onClick={downloadPdf} disabled={pdf === 'busy'} aria-busy={pdf === 'busy'}>
          {pdf === 'busy' ? t.pdfBusy : t.pdfButton}
        </Button>
      </section>

      {/* The footer claim is in the app footer on every screen. */}
      {outcome.kind !== 'unmeasurable' && (
        <footer className="rs-foot">
          <Button variant="secondary" onClick={onRestart}>
            {t.restart}
          </Button>
        </footer>
      )}
    </div>
  )
}
