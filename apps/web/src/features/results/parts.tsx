// Pieces shared by the operator result and the printable report.

import { fill, useLang } from '../../i18n/index.tsx'
import { useClaims } from '../../i18n/claims.ts'
import type { AssessmentRecord } from '../assessment/types.ts'
import { QUALITY } from './references.ts'
import type { InconclusiveReason, Level, Profile, QualityItem, Scored } from './scoring.ts'
import { useResultStrings } from './strings.ts'
import { num } from './format.ts'

export function levelLabel(level: Level, c: ReturnType<typeof useClaims>): string {
  return level === 'elevado' ? c.levelElevated : level === 'baixo' ? c.levelLow : c.levelInconclusive
}

export function LevelCopy({ level }: { level: Level }) {
  const c = useClaims()
  const head = level === 'elevado' ? c.elevatedHeadline : level === 'baixo' ? c.lowHeadline : c.inconclusiveHeadline
  const sub = level === 'elevado' ? c.elevatedSub : level === 'baixo' ? c.lowSub : null
  return (
    <>
      <span className="rs-level-chip">{levelLabel(level, c)}</span>
      <p className="rs-level-head">{head}</p>
      {sub && <p className="rs-level-sub">{sub}</p>}
    </>
  )
}

export function useReasonText(record: AssessmentRecord, scored: Scored): (r: InconclusiveReason) => string {
  const t = useResultStrings()
  const { lang } = useLang()
  return (r) => {
    switch (r) {
      case 'calibration': {
        const deg = record.modules.calibration?.accuracyDeg
        return deg == null
          ? t.reason_calibration_none
          : fill(t.reason_calibration, { deg: num(deg, 1, lang), max: num(QUALITY.calibrationMaxDeg, 1, lang) })
      }
      case 'camera':
        return t.reason_camera
      case 'lines':
        return fill(t.reason_lines, { pct: num(record.modules.silentReading?.assignableLinePct ?? 0, 0, lang), min: QUALITY.linesMinPct })
      case 'too-few-modules':
        return fill(t.reason_too_few, { n: scored.measuredCoreModules.length, min: 2 })
    }
  }
}

export function profileTexts(profile: Profile | null, t: ReturnType<typeof useResultStrings>): { name: string; text: string } {
  if (profile === null) return { name: t.profile_none, text: t.profile_none_text }
  return { name: t[`profile_${profile}`], text: t[`profile_${profile}_text`] }
}

/** The three next-step blocks; `compact` for the printed report. */
export function NextSteps({ record, scored, compact = false }: { record: AssessmentRecord; scored: Scored; compact?: boolean }) {
  const t = useResultStrings()
  const c = useClaims()
  const ctx = record.setup.context
  const level = scored.level
  const eye = scored.vision.eyeExamSuggested
  const pros = [
    { name: t.who_fono, text: t.who_fono_text },
    { name: t.who_neuro, text: t.who_neuro_text },
    { name: t.who_psicoped, text: t.who_psicoped_text },
  ]
  const eyeItem = { name: t.who_eye, text: t.who_eye_text }
  const profileName = profileTexts(scored.profile, t).name.toLowerCase()
  return (
    <div className={compact ? 'rs-next is-compact' : 'rs-next'}>
      <div className="rs-next-block">
        <h3>{t.whoTitle}</h3>
        {level === 'elevado' && (
          <>
            <p>{t[`who_${ctx}`]}</p>
            <ul className="rs-pros">
              {[...(eye ? [eyeItem] : []), ...pros].map((p) => (
                <li key={p.name}>
                  <strong>{p.name}</strong>: {p.text}
                </li>
              ))}
            </ul>
            {ctx === 'clinica' && (
              <blockquote className="rs-referral">
                <span className="rs-referral-label">{t.referralLabel}</span>
                {fill(c.clinicReferral, { profile: profileName })}
              </blockquote>
            )}
          </>
        )}
        {level === 'baixo' && (
          <>
            <p>{t.who_low}</p>
            {eye && (
              <ul className="rs-pros">
                <li>
                  <strong>{eyeItem.name}</strong>: {eyeItem.text}
                </li>
              </ul>
            )}
          </>
        )}
        {level === 'inconclusivo' && <p>{t.who_inconclusive}</p>}
      </div>
      <div className="rs-next-block">
        <h3>{t.meanwhileTitle}</h3>
        {level !== 'elevado' ? (
          <p>{t.meanwhile_low}</p>
        ) : (
          <>
            <ul>
              <li>{t.meanwhile_phonics}</li>
              <li>{t.meanwhile_repeated}</li>
              <li>{t.meanwhile_tts}</li>
            </ul>
            <p className="rs-muted">{t.meanwhile_note}</p>
          </>
        )}
      </div>
    </div>
  )
}

export function ScoreScale({ scored }: { scored: Scored }) {
  const t = useResultStrings()
  const c = useClaims()
  const s = scored.score
  if (!s) return <p className="rs-muted">{t.scoreNone}</p>
  const label = `${c.scoreLabel}: ${s.value} / 100, ${fill(t.scoreInterval, { low: s.low, high: s.high })}`
  return (
    <figure className="rs-scale" role="img" aria-label={label}>
      <div className="rs-scale-track">
        <span className="rs-scale-band" style={{ left: `${s.low}%`, width: `${s.high - s.low}%` }} />
        <span className="rs-scale-mark" style={{ left: `${s.value}%` }}>
          <span className="rs-scale-value">{s.value}</span>
        </span>
      </div>
      <div className="rs-scale-ticks" aria-hidden="true">
        {[0, 25, 50, 75, 100].map((n) => (
          <span key={n} style={{ left: `${n}%` }}>
            {n}
          </span>
        ))}
      </div>
      <figcaption className="rs-scale-ends">
        <span>{t.lessSigns}</span>
        <span>{fill(t.scoreInterval, { low: s.low, high: s.high })}</span>
        <span>{t.moreSigns}</span>
      </figcaption>
    </figure>
  )
}

export function qualityValue(i: QualityItem, t: ReturnType<typeof useResultStrings>, lang: 'pt' | 'en'): string {
  if (i.value === null) return '—'
  switch (i.key) {
    case 'accuracyDeg':
    case 'precisionDeg':
      return `${num(i.value, 1, lang)}°`
    case 'hz':
      return `${num(i.value, 0, lang)} Hz`
    case 'linesPct':
      return `${num(i.value, 0, lang)}%`
    case 'light':
    case 'face':
    case 'mic':
      return i.value ? t.yes : t.no
    default:
      return i.of !== undefined ? fill(t.ofN, { n: i.value, of: i.of }) : String(i.value)
  }
}

