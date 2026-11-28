// The printable report: one to two A4 pages with the result, the quality and
// a QR code generated on the device. Hidden on screen unless opened; it is
// the only thing printed from the result screen (see results.css @media print).

import { fill, useLang } from '../../i18n/index.tsx'
import { useClaims } from '../../i18n/claims.ts'
import { Button } from '../../ui/components.tsx'
import type { AssessmentRecord, ModuleId } from '../assessment/types.ts'
import { contextLabel, dateLabel, flagText, modeLabel, participantLine } from './format.ts'
import { LevelCopy, NextSteps, profileTexts, qualityValue, ScoreScale, useReasonText } from './parts.tsx'
import { QrCode } from './QrCode.tsx'
import type { Scored } from './scoring.ts'
import { useResultStrings } from './strings.ts'

export function Report({ record, scored, qrText, open, onClose }: { record: AssessmentRecord; scored: Scored; qrText: string; open: boolean; onClose: () => void }) {
  const t = useResultStrings()
  const c = useClaims()
  const { lang } = useLang()
  const reasonText = useReasonText(record, scored)
  const profile = profileTexts(scored.profile, t)
  const today = new Date().toISOString()
  return (
    <article className={`rs-report ${open ? 'is-open' : ''}`} aria-hidden={!open} lang={lang === 'pt' ? 'pt-BR' : 'en'}>
      <div className="rs-report-toolbar">
        <Button onClick={() => print()}>{t.print}</Button>
        <Button variant="secondary" onClick={onClose}>
          {t.hideReport}
        </Button>
      </div>

      <div className="rs-page">
        <header className="rs-report-head">
          <div>
            <h1>{t.rpTitle}</h1>
            <p className="rs-report-disclaimer">{c.notDiagnosis}</p>
          </div>
          <QrCode text={qrText} label={t.qrAlt} size={132} />
        </header>

        <p className="rs-report-name">
          {t.rpName} <span className="rs-report-blank" />
        </p>
        <dl className="rs-report-meta">
          <div>
            <dt>{t.rpDate}</dt>
            <dd>{dateLabel(record.startedAt, lang)}</dd>
          </div>
          <div>
            <dt>{t.rpParticipant}</dt>
            <dd>{participantLine(record, t)}</dd>
          </div>
          <div>
            <dt>{t.rpContext}</dt>
            <dd>{contextLabel(record, t)}</dd>
          </div>
          <div>
            <dt>{t.rpSensors}</dt>
            <dd>{modeLabel(record, t)}</dd>
          </div>
        </dl>

        <section className={`rs-report-level rs-level is-${scored.level}`}>
          <h2 className="rs-report-h">{t.rpLevel}</h2>
          <LevelCopy level={scored.level} />
          {scored.level === 'inconclusivo' && (
            <ul className="rs-reasons">
              {scored.reasons.map((r) => (
                <li key={r}>{reasonText(r)}</li>
              ))}
            </ul>
          )}
          {scored.gazeIgnored && <p className="rs-small">{t.voiceOnlyBanner}</p>}
        </section>

        {scored.level !== 'inconclusivo' && (
          <>
            <section>
              <h2 className="rs-report-h">{t.rpProfile}</h2>
              <p>
                <strong>{profile.name}.</strong> {profile.text}
              </p>
            </section>
            <section>
              <h2 className="rs-report-h">{t.rpScore}</h2>
              <ScoreScale scored={scored} />
              <p className="rs-small rs-muted">{c.scoreHint}</p>
            </section>
            <section>
              <h2 className="rs-report-h">{t.rpFlags}</h2>
              {scored.flags.length ? (
                <ol className="rs-flags">
                  {scored.flags.map((f) => (
                    <li key={f.id}>{flagText(f, t, lang, scored.referenceYear)}</li>
                  ))}
                </ol>
              ) : (
                <p>{t.noFlags}</p>
              )}
              <p className="rs-small rs-muted">{c.provisionalBand}</p>
            </section>
          </>
        )}

        <section>
          <h2 className="rs-report-h">{t.rpQuality}</h2>
          <table className="rs-table rs-report-quality">
            <tbody>
              {scored.quality.map((q) => (
                <tr key={q.module}>
                  <th scope="row">{t[`mod_${q.module}`]}</th>
                  <td>{t[`status_${q.status}`]}</td>
                  <td className="rs-small">
                    {q.items.map((i) => `${t[`q_${i.key}`]}: ${qualityValue(i, t, lang)}`).join(' · ')}
                    {q.provenance === 'simulado' ? ' · simulado (demo)' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="rs-small">
            <strong>{t.rpNotMeasured}:</strong>{' '}
            {scored.notMeasured.length
              ? scored.notMeasured.map((n) => t[`nm_${n.module as Exclude<ModuleId, 'environment'>}`]).join('; ')
              : t.none}
          </p>
        </section>

        <section>
          <h2 className="rs-report-h">{t.rpNext}</h2>
          <NextSteps record={record} scored={scored} compact />
        </section>

        <footer className="rs-report-foot">
          <p>
            <strong>{c.footer}</strong>
          </p>
          <p className="rs-small">{t.rpQrCaption}</p>
          <p className="rs-small">{fill(t.rpGenerated, { date: dateLabel(today, lang) })}</p>
        </footer>
      </div>
    </article>
  )
}
