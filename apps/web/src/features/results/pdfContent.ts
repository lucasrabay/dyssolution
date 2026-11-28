// What the PDF report says, as plain blocks of text and tables. Kept apart
// from the drawing (pdfReport.ts) so the content can be tested in node.
// Everything technical lives here and not on the screen. Wording follows
// decision 0007: indicators, never a level, a score or a probability.

import { fill, type Lang } from '../../i18n/index.tsx'
import type { Claims } from '../../i18n/claims.ts'
import type { AssessmentRecord, ModuleId } from '../assessment/types.ts'
import { contextLabel, dateLabel, flagText, inUnit, modeLabel, num, participantLine, seconds } from './format.ts'
import { INDICATOR_IDS, measuredIndicators, outcomeOf } from './outcome.ts'
import { qualityValue, reasonText } from './parts.ts'
import { QUALITY } from './references.ts'
import { sessionLinePct, voiceOnlyByDefault, type Scored } from './scoring.ts'
import type { ResultStrings } from './strings.ts'

export type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'para'; text: string; tone?: 'strong' | 'muted' | 'lead' }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'quote'; label: string; text: string }
  | { kind: 'meta'; rows: [string, string][] }
  | { kind: 'table'; columns: { label: string; width: number }[]; rows: string[][]; note?: string }

export interface ReportContent {
  title: string
  subtitle: string
  generated: string
  footer: string
  qrCaption: string
  blocks: Block[]
}

export function reportContent(
  record: AssessmentRecord,
  scored: Scored,
  t: ResultStrings,
  c: Claims,
  lang: Lang,
  now = new Date(),
  /** `short`: the session was the short one for trying the app out (texts/short.ts); the report says so. */
  opts: { short?: boolean } = {},
): ReportContent {
  const blocks: Block[] = []
  const o = outcomeOf(scored)
  const m = record.modules
  const simulated = Object.values(m).some((x) => x.provenance === 'simulado')
  const ctx = record.setup.context

  // Identification. The name line is left blank, to be filled in by hand.
  blocks.push({
    kind: 'meta',
    rows: [
      [t.rpName, '______________________________'],
      [t.rpDate, dateLabel(record.startedAt, lang)],
      [t.rpParticipant, participantLine(record, t)],
      [t.rpContext, contextLabel(record, t)],
      [t.rpSensors, modeLabel(record, t)],
    ],
  })
  if (simulated) blocks.push({ kind: 'para', text: t.simulatedNote, tone: 'muted' })
  if (opts.short) blocks.push({ kind: 'para', text: t.shortNote, tone: 'muted' })

  // Result.
  blocks.push({ kind: 'heading', text: t.rpResult })
  if (scored.gazeIgnored) {
    const pct = sessionLinePct(record)
    blocks.push({
      kind: 'para',
      text: voiceOnlyByDefault(record) ? fill(t.voiceOnlyLinesBanner, { pct: Math.round(pct ?? 0), min: QUALITY.linesMinPct }) : t.voiceOnlyBanner,
      tone: 'muted',
    })
  }
  const measured = measuredIndicators(scored)
  if (o.kind === 'unmeasurable') {
    blocks.push({ kind: 'para', text: c.unmeasurableHeadline, tone: 'lead' })
    blocks.push({ kind: 'bullets', items: o.reasons.map((r) => reasonText(r, record, t, lang)) })
    blocks.push({ kind: 'para', text: t.retryTips })
  } else if (o.kind === 'none') {
    blocks.push({ kind: 'para', text: c.noneHeadline, tone: 'lead' })
    blocks.push({ kind: 'para', text: fill(t.rpIndicatorsLead, { n: measured.length, found: 0 }), tone: 'muted' })
  } else {
    blocks.push({ kind: 'para', text: c.indicatorsHeadline, tone: 'lead' })
    if (o.indicators.length >= 2) blocks.push({ kind: 'para', text: c.severalAgree, tone: 'strong' })
    blocks.push({ kind: 'para', text: fill(t.rpIndicatorsLead, { n: measured.length, found: o.indicators.length }), tone: 'muted' })
    blocks.push({ kind: 'bullets', items: o.indicators.map((f) => flagText(f, t, lang, scored.referenceYear)) })
    blocks.push({ kind: 'para', text: c.causesSub })
    blocks.push({ kind: 'para', text: c.recommendation, tone: 'strong' })
    if (ctx === 'clinica') {
      const names = o.indicators.map((f) => t[`feat_${f.id}`].toLowerCase()).join('; ')
      blocks.push({ kind: 'quote', label: t.rpReferral, text: fill(c.clinicReferral, { indicators: names }) })
    }
  }

  // Measures and references (not when the reading could not be measured).
  if (o.kind !== 'unmeasurable' && scored.features.length) {
    blocks.push({ kind: 'heading', text: t.rpMeasures })
    blocks.push({
      kind: 'table',
      columns: [
        { label: t.colMeasure, width: 0.26 },
        { label: t.colKind, width: 0.12 },
        { label: t.colResult, width: 0.15 },
        { label: t.colReference, width: 0.15 },
        { label: t.colSource, width: 0.32 },
      ],
      rows: scored.features.map((f) => [
        t[`feat_${f.id}`],
        INDICATOR_IDS.includes(f.id) ? t.rpIndicatorTag : t.rpResearchTag,
        inUnit(f.id, f.value, t, lang),
        `~${inUnit(f.id, f.band.reference, t, lang)}`,
        t[`src_${f.id}`],
      ]),
      note: `${t.rpMeasuresLead} ${c.provisionalBand}`,
    })
  }

  // Each reading: total time is the baseline, next to any gaze measure.
  const gaze = scored.gazeReliable
  const rows: string[][] = []
  m.oralReading?.texts.forEach((x, i) => {
    rows.push([
      fill(t.rpOral, { n: i + 1 }),
      seconds(x.readingMs, lang),
      x.wcpm !== null ? num(x.wcpm, 0, lang) : '—',
      gaze && x.eyeVoiceSpanMs !== null ? `${num(x.eyeVoiceSpanMs, 0, lang)} ms` : '—',
      lineTimes(x.lineTimesMs, lang),
    ])
  })
  const silent = m.silentReading?.text
  if (silent && gaze) {
    rows.push([
      t.rpSilent,
      seconds(silent.readingMs, lang),
      silent.readingMs > 0 ? num(silent.wordCount / (silent.readingMs / 60000), 0, lang) : '—',
      '—',
      lineTimes(silent.lineTimesMs, lang),
    ])
  }
  if (rows.length && o.kind !== 'unmeasurable') {
    blocks.push({ kind: 'heading', text: t.rpReadings })
    blocks.push({
      kind: 'table',
      columns: [
        { label: t.colText, width: 0.16 },
        { label: t.colTime, width: 0.14 },
        { label: t.colWpm, width: 0.14 },
        { label: t.colSpan, width: 0.14 },
        { label: t.colLines, width: 0.42 },
      ],
      rows,
      note: scored.gaze && gaze
        ? fill(t.rpGazeLine, {
            fix: scored.gaze.fixationCount ?? '—',
            ms: scored.gaze.meanFixationMs !== null ? num(scored.gaze.meanFixationMs, 0, lang) : '—',
            sweeps: scored.gaze.returnSweeps ?? '—',
          })
        : undefined,
    })
  }

  // Measurement quality and what was not measured.
  blocks.push({ kind: 'heading', text: t.rpQuality })
  blocks.push({
    kind: 'table',
    columns: [
      { label: t.colStep, width: 0.3 },
      { label: t.colStatus, width: 0.14 },
      { label: t.colDetails, width: 0.56 },
    ],
    rows: scored.quality.map((q) => [
      t[`mod_${q.module}`],
      t[`status_${q.status}`],
      q.items.map((i) => `${t[`q_${i.key}`]}: ${qualityValue(i, t, lang)}`).join(' · ') + (q.provenance === 'simulado' ? ' · simulado (demo)' : ''),
    ]),
    note: `${t.rpNotMeasured}: ${
      scored.notMeasured.length
        ? [
            // Gaze left out by choice or by the line share: one plain line, not "no calibration" / "no camera".
            ...(scored.notMeasured.some((n) => n.reason === 'quality') ? [t.nm_gazeLeftOut] : []),
            ...scored.notMeasured.filter((n) => n.reason !== 'quality').map((n) => t[`nm_${n.module as Exclude<ModuleId, 'environment'>}`]),
          ].join('; ')
        : t.none
    }`,
  })

  // Next steps.
  blocks.push({ kind: 'heading', text: t.rpNext })
  if (o.kind === 'indicators') {
    blocks.push({ kind: 'para', text: `${t.whoTitle}. ${t[`who_${ctx}`]}`, tone: 'strong' })
    const pros = [
      ...(scored.vision.eyeExamSuggested ? [`${t.who_eye}: ${t.who_eye_text}`] : []),
      `${t.who_fono}: ${t.who_fono_text}`,
      `${t.who_neuro}: ${t.who_neuro_text}`,
      `${t.who_psicoped}: ${t.who_psicoped_text}`,
    ]
    blocks.push({ kind: 'bullets', items: pros })
    blocks.push({ kind: 'para', text: t.meanwhileTitle, tone: 'strong' })
    blocks.push({ kind: 'bullets', items: [t.meanwhile_phonics, t.meanwhile_repeated, t.meanwhile_tts] })
    blocks.push({ kind: 'para', text: t.meanwhile_note, tone: 'muted' })
  } else if (o.kind === 'none') {
    blocks.push({ kind: 'para', text: c.noneSub })
    blocks.push({ kind: 'para', text: t.meanwhile_low })
  } else {
    blocks.push({ kind: 'para', text: t.who_inconclusive })
  }

  // Method and limits.
  blocks.push({ kind: 'heading', text: t.rpMethod })
  blocks.push({ kind: 'para', text: t.rpMethodText })

  return {
    title: t.rpTitle,
    subtitle: t.rpSubtitle,
    generated: fill(t.rpGenerated, { date: dateLabel(now.toISOString(), lang) }),
    footer: c.footer,
    qrCaption: t.rpQrCaption,
    blocks,
  }
}

function lineTimes(ms: (number | null)[], lang: Lang): string {
  if (!ms.length) return '—'
  return ms.map((x) => (x === null ? '—' : num(x / 1000, 1, lang))).join(' · ')
}
