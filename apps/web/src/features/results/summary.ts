// What the report holds: the derived payload (shown verbatim in the privacy
// panel) and the compact text inside the QR code. Derived scores only: no
// video, no raw gaze, no audio, no name (docs/privacy.md).

import type { Lang } from '../../i18n/index.tsx'
import type { useClaims } from '../../i18n/claims.ts'
import type { AgeBand, AssessmentRecord, CareContext, ModuleId, SensorMode } from '../assessment/types.ts'
import { usesCamera } from '../assessment/sensors.ts'
import { num } from './format.ts'
import type { FeatureId, Level, Profile, Scored } from './scoring.ts'
import type { ResultStrings } from './strings.ts'

type Claims = ReturnType<typeof useClaims>

export interface ReportPayload {
  kind: 'resumo-triagem-leitura'
  version: 1
  /** YYYY-MM-DD; no time of day. */
  date: string
  context: CareContext
  ageBand: AgeBand
  age: number | null
  schoolYear: number | null
  sensorMode: SensorMode
  gazeIgnored: boolean
  level: Level
  score: number | null
  interval: [number, number] | null
  profile: Profile | null
  flags: { id: FeatureId; value: number; reference: number }[]
  quality: { calibrationDeg: number | null; precisionDeg: number | null; hz: number | null; linesPct: number | null }
  notMeasured: ModuleId[]
  totalReadingSec: number
  simulated: boolean
  notDiagnosis: true
}

const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d

export function buildPayload(record: AssessmentRecord, s: Scored): ReportPayload {
  const m = record.modules
  const gaze = usesCamera(record.setup.sensorMode) && !s.gazeIgnored
  const cal = gaze ? m.calibration : undefined
  return {
    kind: 'resumo-triagem-leitura',
    version: 1,
    date: record.startedAt.slice(0, 10),
    context: record.setup.context,
    ageBand: record.setup.ageBand,
    age: record.setup.age,
    schoolYear: record.setup.schoolYear,
    sensorMode: record.setup.sensorMode,
    gazeIgnored: s.gazeIgnored,
    level: s.level,
    score: s.score?.value ?? null,
    interval: s.score ? [s.score.low, s.score.high] : null,
    profile: s.profile,
    flags: s.flags.map((f) => ({ id: f.id, value: round(f.value, 2), reference: round(f.band.reference, 2) })),
    quality: {
      calibrationDeg: cal?.accuracyDeg ?? null,
      precisionDeg: cal?.precisionDeg ?? null,
      hz: gaze ? (cal?.effectiveHz ?? m.environment?.effectiveHz ?? null) : null,
      linesPct: gaze ? (m.silentReading?.assignableLinePct ?? null) : null,
    },
    notMeasured: s.notMeasured.map((n) => n.module),
    totalReadingSec: round(s.totals.readingMs / 1000, 1),
    simulated: Object.values(m).some((x) => x.provenance === 'simulado'),
    notDiagnosis: true,
  }
}

/** Strip accents and symbols so any QR reader shows the text correctly. */
export function ascii(text: string): string {
  return text
    .replace(/×/g, 'x')
    .replace(/°/g, ' graus')
    .replace(/[–—]/g, '-')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\x20-\x7e\n]/g, '')
}

const LEVEL_KEY = { baixo: 'levelLow', elevado: 'levelElevated', inconclusivo: 'levelInconclusive' } as const

const FLAG_UNIT: Record<FeatureId, (v: number, lang: Lang) => string> = {
  wordLength: (v, l) => `${num(v, 1, l)}x`,
  pseudoword: (v, l) => `${num(v * 100, 0, l)}%`,
  phonology: (v, l) => `${num(v * 100, 0, l)}%`,
  ran: (v, l) => `${num(v, 2, l)}s/item`,
  wcpm: (v, l) => `${num(v, 0, l)}ppm`,
  eyeVoiceSpan: (v, l) => `${num(v, 1, l)}pal`,
  silentWpm: (v, l) => `${num(v, 0, l)}ppm`,
  arhq: (v, l) => `${num(v, 1, l)}/4`,
  teacher: (v, l) => `${num(v, 1, l)}/4`,
}

/** The compact text inside the QR code. */
export function summaryText(p: ReportPayload, t: ResultStrings, c: Claims, lang: Lang): string {
  const lines: string[] = [t.sum_title]
  const who = [p.age !== null ? `${p.age}a` : null, p.schoolYear !== null ? `${p.schoolYear}o ano` : null, t[`ctx_${p.context}`]].filter(Boolean).join(', ')
  lines.push(`${t.sum_date}: ${p.date} | ${who}`)
  lines.push(`${t.sum_level}: ${c[LEVEL_KEY[p.level]].toUpperCase()}${p.score !== null && p.interval ? ` | ${t.sum_score} ${p.score}/100 (${p.interval[0]}-${p.interval[1]})` : ''}`)
  if (p.profile) lines.push(`${t.sum_profile}: ${t[`profile_${p.profile}`]}`)
  if (p.flags.length) {
    const flags = p.flags.map((f) => `${t[`feat_${f.id}`]} ${FLAG_UNIT[f.id](f.value, lang)} (${t.sum_ref} ${FLAG_UNIT[f.id](f.reference, lang)})`)
    lines.push(`${t.sum_flags}: ${flags.join('; ')}`)
  }
  const q = p.quality
  const quality = [
    q.calibrationDeg !== null ? `${t.sum_calib} ${num(q.calibrationDeg, 1, lang)}°` : null,
    q.hz !== null ? `${num(q.hz, 0, lang)} Hz` : null,
    q.linesPct !== null ? `${t.sum_lines} ${num(q.linesPct, 0, lang)}%` : null,
  ].filter(Boolean)
  lines.push(`${t.sum_quality}: ${quality.length ? quality.join(' | ') : '-'}`)
  lines.push(`${t.sum_notMeasured}: ${p.notMeasured.length ? p.notMeasured.map((m) => t[`mod_${m}`]).join(', ') : '-'}`)
  if (p.simulated) lines.push(t.sum_simulated)
  lines.push(c.footer)
  return ascii(lines.join('\n'))
}
