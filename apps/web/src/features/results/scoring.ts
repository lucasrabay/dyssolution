// Scoring: from an AssessmentRecord to a level, a continuous score with an
// uncertainty interval, a profile and at most five explainable flags.
// Pure and rule-based; every number it uses is listed in ./references.ts.
//
// What it never produces: a probability of any condition. The level says
// whether the reading measures look like they need a professional's attention,
// and "inconclusivo" whenever the session could not be measured well.

import type {
  AgeBand,
  AssessmentRecord,
  LexicalResult,
  ModuleId,
  OralReadingResult,
  PhonologyResult,
  Provenance,
  QuestionnaireResult,
  RanResult,
  SilentReadingResult,
} from '../assessment/types.ts'
import { usesCamera, usesMic } from '../assessment/sensors.ts'
import {
  ARHQ_MEAN,
  EYE_VOICE_SPAN_WORDS,
  PHONOLOGY_ACCURACY,
  PSEUDOWORD_ACCURACY,
  QUALITY,
  TEACHER_MEAN,
  WORD_LENGTH_RATIO,
  ranPerItemBand,
  referenceYear,
  silentWpmBand,
  wcpmBand,
  type Band,
} from './references.ts'

export type Level = 'baixo' | 'elevado' | 'inconclusivo'
export type Profile = 'decodificacao' | 'compreensao-oral' | 'misto'
export type FeatureId = 'wordLength' | 'pseudoword' | 'phonology' | 'ran' | 'wcpm' | 'eyeVoiceSpan' | 'silentWpm' | 'arhq' | 'teacher'
export type Domain = 'decodificacao' | 'fluencia' | 'fonologia' | 'nomeacao' | 'olhar' | 'relato'
export type Direction = 'higher-worse' | 'lower-worse'

export interface Feature {
  id: FeatureId
  domain: Domain
  module: ModuleId
  /** Core features (voice + touch) decide the level; the rest only support it. */
  core: boolean
  value: number
  band: Band
  direction: Direction
  /** 0 at the reference, 0.5 at the threshold, 1 well past it. */
  severity: number
  flagged: boolean
  provenance: Provenance
  /** Extra numbers for the explanation on screen. */
  detail: Record<string, number | null>
}

export type InconclusiveReason = 'calibration' | 'camera' | 'lines' | 'too-few-modules'
export type QualityStatus = 'ok' | 'atencao' | 'falhou'
export type QualityKey =
  | 'accuracyDeg'
  | 'precisionDeg'
  | 'hz'
  | 'attempts'
  | 'linesPct'
  | 'lineChanges'
  | 'trials'
  | 'noResponse'
  | 'longPauses'
  | 'voiceTexts'
  | 'answered'
  | 'light'
  | 'face'
  | 'mic'
export interface QualityItem {
  key: QualityKey
  /** Booleans are 1 / 0. `lineChanges` carries `of` as the expected count. */
  value: number | null
  of?: number
  status: QualityStatus
}
export interface ModuleQuality {
  module: ModuleId
  provenance: Provenance
  status: QualityStatus
  items: QualityItem[]
}

export type NotMeasuredReason = 'sensor-mode' | 'permission' | 'quality' | 'operator' | 'insufficient' | 'missing'
export interface NotMeasured {
  module: ModuleId
  reason: NotMeasuredReason
}

export interface GazeSummary {
  /** Total reading time of the silent text: the baseline shown next to gaze measures. */
  readingMs: number
  fixationCount: number | null
  meanFixationMs: number | null
  returnSweeps: number | null
  assignableLinePct: number | null
}

export interface Scored {
  level: Level
  reasons: InconclusiveReason[]
  /** 0–100, higher = more signs of reading difficulty. Null when inconclusive. */
  score: { value: number; low: number; high: number } | null
  profile: Profile | null
  features: Feature[]
  /** At most five flagged features, core first, most severe first. */
  flags: Feature[]
  coreFlagCount: number
  measuredCoreModules: ModuleId[]
  quality: ModuleQuality[]
  notMeasured: NotMeasured[]
  totals: { oralReadingMs: number; silentReadingMs: number; readingMs: number }
  gaze: GazeSummary | null
  vision: { wearsGlasses: boolean | null; eyeExamLastYear: boolean | null; eyeExamSuggested: boolean }
  /** Literacy in another language: references fit less well, interval widened. */
  otherLiteracyLanguage: boolean
  /** Whether gaze-dependent measures were left out ("Continuar só com voz"). */
  gazeIgnored: boolean
  /** Gaze was used and passed its quality gates; gaze numbers are shown only then. */
  gazeReliable: boolean
  /** The school year the fluency reference uses (null for adults). */
  referenceYear: number | null
}

export interface ScoreOptions {
  /** Leave out every gaze measure and gaze quality gate, as in "Continuar só com voz". */
  ignoreGaze?: boolean
}

/** Fewest core modules that must carry data for a result. */
export const MIN_CORE_MODULES = 1
/** Core flags needed for "elevado". */
export const ELEVATED_CORE_FLAGS = 2
export const MAX_FLAGS = 5

// The flow is the reading only (team decision 2026-11-28): the task modules
// still score if a record carries them, but they are neither core nor listed
// as not measured.
const CORE_MODULES: ModuleId[] = ['oralReading', 'silentReading']
export const MEASURING_MODULES: ModuleId[] = ['calibration', 'oralReading', 'silentReading']
const GAZE_MODULES: ModuleId[] = ['calibration', 'silentReading']

const WEIGHT_CORE = 1
const WEIGHT_SUPPORT = 0.5

// ---------- small statistics ----------

export function median(xs: readonly number[]): number | null {
  if (xs.length === 0) return null
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export function mean(xs: readonly number[]): number | null {
  if (xs.length === 0) return null
  return xs.reduce((a, b) => a + b, 0) / xs.length
}

/** Least-squares slope of y on x; null with fewer than two distinct x. */
export function slope(points: readonly { x: number; y: number }[]): number | null {
  const mx = mean(points.map((p) => p.x))
  const my = mean(points.map((p) => p.y))
  if (mx === null || my === null) return null
  let sxx = 0
  let sxy = 0
  for (const p of points) {
    sxx += (p.x - mx) ** 2
    sxy += (p.x - mx) * (p.y - my)
  }
  return sxx === 0 ? null : sxy / sxx
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

export function severityOf(value: number, band: Band, direction: Direction): number {
  const span = direction === 'higher-worse' ? band.threshold - band.reference : band.reference - band.threshold
  if (span <= 0) return 0
  const past = direction === 'higher-worse' ? value - band.reference : band.reference - value
  return clamp((past / span) * 0.5, 0, 1)
}

function feature(
  f: Omit<Feature, 'severity' | 'flagged'>,
): Feature {
  const severity = severityOf(f.value, f.band, f.direction)
  const flagged = f.direction === 'higher-worse' ? f.value >= f.band.threshold : f.value <= f.band.threshold
  return { ...f, severity, flagged }
}

// ---------- features ----------

/** Lexical RTs faster than this are anticipations, not reading. */
const MIN_RT_MS = 200

export function wordLengthFeature(lex: LexicalResult, band: AgeBand): Feature | null {
  const correct = lex.trials.filter((t) => t.correct && t.rtMs !== null && t.rtMs >= MIN_RT_MS)
  const words = correct.filter((t) => t.isWord)
  const split = (ts: typeof correct) => ({
    short: ts.filter((t) => t.syllables <= 2).map((t) => t.rtMs as number),
    long: ts.filter((t) => t.syllables >= 3).map((t) => t.rtMs as number),
  })
  let groups = split(words)
  if (groups.short.length < 3 || groups.long.length < 3) groups = split(correct)
  if (groups.short.length < 3 || groups.long.length < 3) return null
  const shortMs = median(groups.short) as number
  const longMs = median(groups.long) as number
  const ratio = longMs / shortMs
  const msPerLetter = slope(correct.map((t) => ({ x: t.letters, y: t.rtMs as number })))
  return feature({
    id: 'wordLength',
    domain: 'decodificacao',
    module: 'lexical',
    core: true,
    value: ratio,
    band: WORD_LENGTH_RATIO[band],
    direction: 'higher-worse',
    provenance: lex.provenance,
    detail: { shortMs, longMs, msPerLetter, nShort: groups.short.length, nLong: groups.long.length },
  })
}

export function pseudowordFeature(lex: LexicalResult, band: AgeBand): Feature | null {
  const answered = lex.trials.filter((t) => t.answeredWord !== null)
  const pseudo = answered.filter((t) => !t.isWord)
  if (pseudo.length < 4) return null
  const acc = pseudo.filter((t) => t.correct).length / pseudo.length
  const all = answered.length ? answered.filter((t) => t.correct).length / answered.length : null
  return feature({
    id: 'pseudoword',
    domain: 'decodificacao',
    module: 'lexical',
    core: true,
    value: acc,
    band: PSEUDOWORD_ACCURACY[band],
    direction: 'lower-worse',
    provenance: lex.provenance,
    detail: { n: pseudo.length, lexicalAccuracy: all },
  })
}

export function phonologyFeature(ph: PhonologyResult, band: AgeBand): Feature | null {
  if (ph.trials.length < 4) return null
  const acc = (ts: typeof ph.trials) => (ts.length ? ts.filter((t) => t.correct).length / ts.length : null)
  return feature({
    id: 'phonology',
    domain: 'fonologia',
    module: 'phonology',
    core: true,
    value: acc(ph.trials) as number,
    band: PHONOLOGY_ACCURACY[band],
    direction: 'lower-worse',
    provenance: ph.provenance,
    detail: {
      silaba: acc(ph.trials.filter((t) => t.level === 'silaba')),
      fonema: acc(ph.trials.filter((t) => t.level === 'fonema')),
      n: ph.trials.length,
    },
  })
}

export function ranFeature(ran: RanResult, band: AgeBand): Feature | null {
  if (ran.totalMs === null || ran.totalMs <= 0 || ran.itemCount <= 0) return null
  return feature({
    id: 'ran',
    domain: 'nomeacao',
    module: 'ran',
    core: true,
    value: ran.totalMs / ran.itemCount / 1000,
    band: ranPerItemBand(ran.kind, band),
    direction: 'higher-worse',
    provenance: ran.provenance,
    detail: { totalSec: ran.totalMs / 1000, items: ran.itemCount, longPauses: ran.longPauses },
  })
}

export function wcpmFeature(oral: OralReadingResult, year: number | null): Feature | null {
  const voiced = oral.texts.filter((t) => t.wcpm !== null && t.wcpm > 0)
  const wcpm = median(voiced.map((t) => t.wcpm as number))
  if (wcpm === null) return null
  return feature({
    id: 'wcpm',
    domain: 'fluencia',
    module: 'oralReading',
    core: true,
    value: wcpm,
    band: wcpmBand(year),
    direction: 'lower-worse',
    provenance: oral.provenance,
    detail: {
      texts: voiced.length,
      errors: median(voiced.filter((t) => t.errors !== null).map((t) => t.errors as number)),
      readingMs: oral.texts.reduce((a, t) => a + t.readingMs, 0),
    },
  })
}

export function eyeVoiceSpanFeature(oral: OralReadingResult): Feature | null {
  const both = oral.texts.filter((t) => t.eyeVoiceSpanMs !== null && t.wcpm !== null && t.wcpm > 0)
  if (both.length === 0) return null
  const words = median(both.map((t) => ((t.eyeVoiceSpanMs as number) / 1000) * ((t.wcpm as number) / 60))) as number
  return feature({
    id: 'eyeVoiceSpan',
    domain: 'olhar',
    module: 'oralReading',
    core: true,
    value: words,
    band: EYE_VOICE_SPAN_WORDS,
    direction: 'lower-worse',
    provenance: oral.provenance,
    detail: { ms: median(both.map((t) => t.eyeVoiceSpanMs as number)), readingMs: both.reduce((a, t) => a + t.readingMs, 0) },
  })
}

export function silentWpmFeature(silent: SilentReadingResult, year: number | null): Feature | null {
  const t = silent.text
  if (t.readingMs <= 0 || t.wordCount <= 0) return null
  return feature({
    id: 'silentWpm',
    domain: 'olhar',
    module: 'silentReading',
    core: true,
    value: t.wordCount / (t.readingMs / 60000),
    band: silentWpmBand(year),
    direction: 'lower-worse',
    provenance: silent.provenance,
    detail: { readingMs: t.readingMs, assignableLinePct: silent.assignableLinePct },
  })
}

export function questionnaireFeatures(q: QuestionnaireResult): Feature[] {
  const out: Feature[] = []
  const arhq = mean(q.arhq)
  if (arhq !== null && q.arhq.length >= 3) {
    out.push(
      feature({ id: 'arhq', domain: 'relato', module: 'questionnaire', core: false, value: arhq, band: ARHQ_MEAN, direction: 'higher-worse', provenance: q.provenance, detail: { n: q.arhq.length } }),
    )
  }
  const teacher = q.teacher ? mean(q.teacher) : null
  if (teacher !== null && q.teacher && q.teacher.length >= 2) {
    out.push(
      feature({ id: 'teacher', domain: 'relato', module: 'questionnaire', core: false, value: teacher, band: TEACHER_MEAN, direction: 'higher-worse', provenance: q.provenance, detail: { n: q.teacher.length } }),
    )
  }
  return out
}

// ---------- quality ----------

const worst = (xs: QualityStatus[]): QualityStatus => (xs.includes('falhou') ? 'falhou' : xs.includes('atencao') ? 'atencao' : 'ok')
const hzStatus = (hz: number | null): QualityStatus => (hz === null ? 'atencao' : hz >= QUALITY.hzOk ? 'ok' : hz >= QUALITY.hzMin ? 'atencao' : 'falhou')
const degStatus = (deg: number | null): QualityStatus =>
  deg === null ? 'atencao' : deg <= QUALITY.calibrationOkDeg ? 'ok' : deg <= QUALITY.calibrationMaxDeg ? 'atencao' : 'falhou'
const pctStatus = (pct: number | null): QualityStatus =>
  pct === null ? 'atencao' : pct >= QUALITY.linesOkPct ? 'ok' : pct >= QUALITY.linesMinPct ? 'atencao' : 'falhou'
const boolStatus = (b: boolean | null, bad: QualityStatus = 'atencao'): QualityStatus => (b === null ? 'atencao' : b ? 'ok' : bad)
const bool = (b: boolean | null) => (b === null ? null : b ? 1 : 0)

function item(key: QualityKey, value: number | null, status: QualityStatus, of?: number): QualityItem {
  return of === undefined ? { key, value, status } : { key, value, status, of }
}

export function moduleQuality(record: AssessmentRecord, gaze: boolean): ModuleQuality[] {
  const m = record.modules
  const out: ModuleQuality[] = []
  const push = (module: ModuleId, provenance: Provenance, items: QualityItem[]) =>
    out.push({ module, provenance, items, status: worst(items.map((i) => i.status)) })

  if (m.environment) {
    const e = m.environment
    const items: QualityItem[] = [item('mic', bool(e.micOk), boolStatus(e.micOk))]
    if (gaze) {
      items.unshift(
        item('hz', e.effectiveHz, hzStatus(e.effectiveHz)),
        item('light', bool(e.lightOk), boolStatus(e.lightOk)),
        item('face', bool(e.faceCentered), boolStatus(e.faceCentered)),
      )
    }
    push('environment', e.provenance, items)
  }
  if (m.calibration && gaze) {
    const c = m.calibration
    push('calibration', c.provenance, [
      item('accuracyDeg', c.accuracyDeg, c.passed ? degStatus(c.accuracyDeg) : 'falhou'),
      item('precisionDeg', c.precisionDeg, c.precisionDeg === null ? 'atencao' : c.precisionDeg <= 1.5 ? 'ok' : 'atencao'),
      item('hz', c.effectiveHz, hzStatus(c.effectiveHz)),
      item('attempts', c.attempts, c.attempts <= 1 ? 'ok' : 'atencao'),
    ])
  }
  if (m.phonology) {
    const n = m.phonology.trials.length
    push('phonology', m.phonology.provenance, [item('trials', n, n >= 8 ? 'ok' : n >= 4 ? 'atencao' : 'falhou')])
  }
  if (m.ran) {
    const r = m.ran
    push('ran', r.provenance, [
      item('trials', r.itemCount, r.totalMs === null ? 'falhou' : r.itemCount >= 20 ? 'ok' : 'atencao'),
      item('longPauses', r.longPauses, r.longPauses <= 3 ? 'ok' : 'atencao'),
    ])
  }
  if (m.lexical) {
    const n = m.lexical.trials.length
    const none = m.lexical.trials.filter((t) => t.answeredWord === null).length
    push('lexical', m.lexical.provenance, [
      item('trials', n, n >= 20 ? 'ok' : n >= 8 ? 'atencao' : 'falhou'),
      item('noResponse', none, n > 0 && none / n <= 0.1 ? 'ok' : 'atencao'),
    ])
  }
  if (m.oralReading) {
    const o = m.oralReading
    const voiced = o.texts.filter((t) => t.wcpm !== null).length
    const items: QualityItem[] = [item('voiceTexts', voiced, voiced >= 3 ? 'ok' : voiced >= 1 ? 'atencao' : 'falhou', o.texts.length)]
    const sessions = o.texts.map((t) => t.session).filter((s) => s !== null)
    if (gaze && sessions.length) {
      const hz = median(sessions.map((s) => s.gazeQuality.samplesPerSecond))
      const deg = median(sessions.filter((s) => s.gazeQuality.accuracyDeg !== null).map((s) => s.gazeQuality.accuracyDeg as number))
      items.push(item('hz', hz, hzStatus(hz)), item('accuracyDeg', deg, degStatus(deg)))
    }
    push('oralReading', o.provenance, items)
  }
  if (m.silentReading && gaze) {
    const s = m.silentReading
    const items: QualityItem[] = [item('linesPct', s.assignableLinePct, pctStatus(s.assignableLinePct))]
    const q = s.text.session?.gazeQuality
    if (q) {
      items.push(
        item('hz', q.samplesPerSecond, hzStatus(q.samplesPerSecond)),
        item('lineChanges', q.lineChangesDetected, q.lineChangesDetected === q.lineChangesExpected ? 'ok' : 'atencao', q.lineChangesExpected),
      )
    }
    push('silentReading', s.provenance, items)
  }
  if (m.questionnaire) {
    const q = m.questionnaire
    const n = q.arhq.length + (q.teacher?.length ?? 0)
    push('questionnaire', q.provenance, [item('answered', n, q.arhq.length >= 3 ? 'ok' : 'atencao')])
  }
  return out
}

// ---------- the whole record ----------

function sensorAllows(module: ModuleId, record: AssessmentRecord): boolean {
  const mode = record.setup.sensorMode
  if (GAZE_MODULES.includes(module)) return usesCamera(mode)
  if (module === 'ran' || module === 'oralReading') return usesMic(mode)
  return true
}

/** Features the full battery could give in this context (for the interval width). */
function possibleWeight(record: AssessmentRecord): number {
  const core = 5 * WEIGHT_CORE
  const support = (record.setup.context === 'escola' ? 4 : 3) * WEIGHT_SUPPORT // evs, silent, arhq (+ teacher)
  return core + support
}

export function scoreRecord(record: AssessmentRecord, options: ScoreOptions = {}): Scored {
  const { setup, modules: m } = record
  const gazeIgnored = options.ignoreGaze === true
  const gaze = usesCamera(setup.sensorMode) && !gazeIgnored
  const year = referenceYear(setup.ageBand, setup.age, setup.schoolYear)

  const features: Feature[] = []
  const add = (f: Feature | null) => {
    if (f) features.push(f)
  }
  if (m.lexical) {
    add(wordLengthFeature(m.lexical, setup.ageBand))
    add(pseudowordFeature(m.lexical, setup.ageBand))
  }
  if (m.phonology) add(phonologyFeature(m.phonology, setup.ageBand))
  if (m.ran) add(ranFeature(m.ran, setup.ageBand))
  if (m.oralReading) {
    add(wcpmFeature(m.oralReading, year))
    if (gaze) add(eyeVoiceSpanFeature(m.oralReading))
  }
  if (m.silentReading && gaze) add(silentWpmFeature(m.silentReading, year))
  if (m.questionnaire) features.push(...questionnaireFeatures(m.questionnaire))

  const measuredCoreModules = CORE_MODULES.filter((mod) => features.some((f) => f.core && f.module === mod))

  // Quality gates: a bad webcam session is "refazer", never a high level.
  const reasons: InconclusiveReason[] = []
  if (gaze) {
    if (m.environment && !m.environment.cameraOk) reasons.push('camera')
    if (!m.calibration || !m.calibration.passed) reasons.push('calibration')
    const pct = sessionLinePct(record)
    if (pct !== null && pct < QUALITY.linesMinPct) reasons.push('lines')
  }
  if (measuredCoreModules.length < MIN_CORE_MODULES) reasons.push('too-few-modules')

  const gazeReliable = gaze && !reasons.some((r) => r === 'calibration' || r === 'camera' || r === 'lines')

  const coreFlagCount = features.filter((f) => f.core && f.flagged).length
  // With fewer core measures than the threshold (voice only: reading speed
  // alone), every measured one must be flagged. Reading speed alone separates
  // well in Brazilian children (AUC 0.85-0.97, Cogo-Moreira 2023).
  const coreMeasured = features.filter((f) => f.core).length
  const needed = Math.max(1, Math.min(ELEVATED_CORE_FLAGS, coreMeasured))
  const level: Level = reasons.length ? 'inconclusivo' : coreFlagCount >= needed ? 'elevado' : 'baixo'

  const flags = features
    .filter((f) => f.flagged)
    .sort((a, b) => Number(b.core) - Number(a.core) || b.severity - a.severity)
    .slice(0, MAX_FLAGS)

  const otherLiteracyLanguage = m.questionnaire?.literacyLanguage === 'outra'
  let score: Scored['score'] = null
  if (level !== 'inconclusivo') {
    let sw = 0
    let sws = 0
    for (const f of features) {
      const w = f.core ? WEIGHT_CORE : WEIGHT_SUPPORT
      sw += w
      sws += w * f.severity ** 2
    }
    // Quadratic mean: a few clear signs are not washed out by many typical ones.
    const value = Math.round(100 * Math.sqrt(sws / sw))
    const coverage = Math.min(1, sw / possibleWeight(record))
    const half = Math.round(8 + 22 * (1 - coverage) + (otherLiteracyLanguage ? 5 : 0))
    score = { value, low: Math.max(0, value - half), high: Math.min(100, value + half) }
  }

  let profile: Profile | null = null
  if (level !== 'inconclusivo') {
    const decoding = features.some((f) => f.flagged && f.domain !== 'relato')
    const teacher = features.some((f) => f.flagged && f.id === 'teacher')
    const reported = teacher || features.some((f) => f.flagged && f.id === 'arhq')
    if (decoding && teacher) profile = 'misto'
    else if (decoding) profile = 'decodificacao'
    else if (reported) profile = 'compreensao-oral'
  }

  const notMeasured: NotMeasured[] = []
  for (const mod of MEASURING_MODULES) {
    const present = m[mod] !== undefined
    if (GAZE_MODULES.includes(mod) && gazeIgnored && usesCamera(setup.sensorMode)) {
      notMeasured.push({ module: mod, reason: 'quality' })
    } else if (!present) {
      notMeasured.push({ module: mod, reason: record.skipped[mod] ?? (sensorAllows(mod, record) ? 'missing' : 'sensor-mode') })
    } else if (mod !== 'calibration' && !features.some((f) => f.module === mod)) {
      notMeasured.push({ module: mod, reason: 'insufficient' })
    }
  }

  const oralReadingMs = m.oralReading?.texts.reduce((a, t) => a + t.readingMs, 0) ?? 0
  const silentReadingMs = gaze ? (m.silentReading?.text.readingMs ?? 0) : 0
  let gazeSummary: GazeSummary | null = null
  if (gazeReliable && m.silentReading && m.silentReading.text.readingMs > 0) {
    const s = m.silentReading.text.session
    // The gaze numbers exist only when the session could measure them.
    const measured = s?.gaze.status === 'measured' ? s.gaze.measures : null
    gazeSummary = {
      readingMs: m.silentReading.text.readingMs,
      fixationCount: measured?.fixationCount ?? null,
      meanFixationMs: measured?.meanFixationMs ?? null,
      returnSweeps: s?.gazeQuality.lineChangesDetected ?? null,
      assignableLinePct: m.silentReading.assignableLinePct,
    }
  }

  const q = m.questionnaire
  const wearsGlasses = q?.wearsGlasses ?? null
  const eyeExamLastYear = q?.eyeExamLastYear ?? null
  const eyeExamSuggested = eyeExamLastYear === false || (wearsGlasses === true && eyeExamLastYear !== true)

  return {
    level,
    reasons,
    score,
    profile,
    features,
    flags,
    coreFlagCount,
    measuredCoreModules,
    quality: moduleQuality(record, gaze),
    notMeasured,
    totals: { oralReadingMs, silentReadingMs, readingMs: oralReadingMs + silentReadingMs },
    gaze: gazeSummary,
    vision: { wearsGlasses, eyeExamLastYear, eyeExamSuggested },
    otherLiteracyLanguage,
    gazeIgnored,
    gazeReliable,
    referenceYear: year,
  }
}

// ---------- within-person profile ----------

export type Standing = 'strength' | 'typical' | 'attention'
export interface DomainStanding {
  domain: Domain
  /** Highest severity among the domain's features. */
  severity: number
  standing: Standing
  simulated: boolean
}

export const DOMAIN_ORDER: Domain[] = ['decodificacao', 'fluencia', 'fonologia', 'nomeacao', 'olhar', 'relato']

/**
 * Areas compared with each other: a point of attention is past the reference
 * threshold, a relative strength sits clearly below the person's own mean.
 */
export function withinPerson(features: readonly Feature[]): { domains: DomainStanding[]; mean: number } {
  const domains: DomainStanding[] = []
  for (const domain of DOMAIN_ORDER) {
    const fs = features.filter((f) => f.domain === domain)
    if (!fs.length) continue
    domains.push({ domain, severity: Math.max(...fs.map((f) => f.severity)), standing: 'typical', simulated: fs.some((f) => f.provenance === 'simulado') })
  }
  const m = mean(domains.map((d) => d.severity)) ?? 0
  for (const d of domains) d.standing = d.severity >= 0.5 ? 'attention' : d.severity < m - 0.15 ? 'strength' : 'typical'
  return { domains, mean: m }
}

/** Whether "Continuar só com voz" can give a result from what was recorded. */
export function voiceOnlyPossible(record: AssessmentRecord): boolean {
  return scoreRecord(record, { ignoreGaze: true }).level !== 'inconclusivo'
}

/**
 * The camera and the calibration were good and only the line share fell
 * short: the gaze could not follow the lines, not the camera the eyes. Then
 * the result leaves the gaze measures out by itself, as "Continuar só com voz"
 * does, instead of asking for a new session (test log T22). Gaze measures
 * still never decide a result here, so a bad gaze session is never a high level.
 */
export function voiceOnlyByDefault(record: AssessmentRecord): boolean {
  const full = scoreRecord(record)
  return full.reasons.length === 1 && full.reasons[0] === 'lines' && voiceOnlyPossible(record)
}

/**
 * Share of the lines read with the camera that the gaze put a time on,
 * percent, pooled over the reading aloud and the silent reading. The quality
 * gate is about the camera, so it counts every line it followed: the silent
 * text alone is two to nine screens, and a reader who skims it (test log T22:
 * 2 short screens, 0%, while 6 of 9 screens aloud were measured) refused a
 * whole session. Records made before the counts were kept fall back to the
 * silent text's share. Null when no step was read with the camera.
 */
export function sessionLinePct(record: AssessmentRecord): number | null {
  const shares = [record.modules.oralReading?.lineShare, record.modules.silentReading?.lineShare].filter(
    (x): x is NonNullable<typeof x> => !!x,
  )
  const lines = shares.reduce((n, x) => n + x.lines, 0)
  if (lines > 0) return Math.round((100 * shares.reduce((n, x) => n + x.timed, 0)) / lines)
  return record.modules.silentReading?.assignableLinePct ?? null
}
