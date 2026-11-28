// Turning scored numbers into text, in the current language. Pure: it takes
// the string tables as arguments so it can be tested without React.

import type { Lang } from '../../i18n/index.tsx'
import { fill } from '../../i18n/index.tsx'
import type { AssessmentRecord } from '../assessment/types.ts'
import type { Feature, FeatureId } from './scoring.ts'
import type { ResultStrings } from './strings.ts'

export function num(n: number, digits: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
}

export function seconds(ms: number, lang: Lang): string {
  return `${num(ms / 1000, 1, lang)} s`
}

const DIGITS: Record<FeatureId, number> = {
  wordLength: 1,
  pseudoword: 0,
  phonology: 0,
  ran: 2,
  wcpm: 0,
  eyeVoiceSpan: 1,
  silentWpm: 0,
  arhq: 1,
  teacher: 1,
}

/** A number in the unit of the feature, e.g. "2,2×", "58%", "0,89 s por item". */
export function inUnit(id: FeatureId, value: number, t: ResultStrings, lang: Lang): string {
  const d = DIGITS[id]
  switch (id) {
    case 'wordLength':
      return fill(t.unit_x, { n: num(value, d, lang) })
    case 'pseudoword':
    case 'phonology':
      return fill(t.unit_pct, { n: num(value * 100, d, lang) })
    case 'ran':
      return fill(t.unit_secItem, { n: num(value, d, lang) })
    case 'wcpm':
      return fill(t.unit_wcpm, { n: num(value, d, lang) })
    case 'eyeVoiceSpan': {
      const singular = lang === 'pt' ? value < 2 : Math.abs(value - 1) < 0.05
      return fill(singular ? t.unit_word : t.unit_words, { n: num(value, d, lang) })
    }
    case 'silentWpm':
      return fill(t.unit_wpm, { n: num(value, d, lang) })
    case 'arhq':
    case 'teacher':
      return fill(t.unit_of4, { n: num(value, d, lang) })
  }
}

export function yearLabel(year: number | null, t: ResultStrings): string {
  return year === null ? t.adultYear : fill(t.metaYear, { year })
}

const pctOrDash = (x: number | null, lang: Lang) => (x === null ? '—' : `${num(x * 100, 0, lang)}%`)

/** The plain-language explanation of a flag, with its numbers. */
export function flagText(f: Feature, t: ResultStrings, lang: Lang, year: number | null): string {
  const value = inUnit(f.id, f.value, t, lang)
  const ref = inUnit(f.id, f.band.reference, t, lang)
  const time = f.detail.readingMs != null ? seconds(f.detail.readingMs, lang) : '—'
  switch (f.id) {
    case 'wordLength':
      return fill(t.flag_wordLength, { value, ref, slope: num(Math.max(0, f.detail.msPerLetter ?? 0), 0, lang) })
    case 'pseudoword':
      return fill(t.flag_pseudoword, { value, ref })
    case 'phonology':
      return fill(t.flag_phonology, { value, ref, syl: pctOrDash(f.detail.silaba, lang), pho: pctOrDash(f.detail.fonema, lang) })
    case 'ran':
      return fill(t.flag_ran, { value, ref })
    case 'wcpm':
      return fill(t.flag_wcpm, { value, ref, n: f.detail.texts ?? 0, year: yearLabel(year, t) })
    case 'eyeVoiceSpan':
      return fill(t.flag_eyeVoiceSpan, { value, ref, time })
    case 'silentWpm':
      return fill(t.flag_silentWpm, { value, ref, time })
    case 'arhq':
      return fill(t.flag_arhq, { value })
    case 'teacher':
      return fill(t.flag_teacher, { value })
  }
}

/** "8 anos · 3º ano · 6–9 anos" style participant line (no name, ever). */
export function participantLine(record: AssessmentRecord, t: ResultStrings): string {
  const s = record.setup
  const parts: string[] = []
  if (s.age !== null) parts.push(fill(t.metaAge, { age: s.age }))
  if (s.schoolYear !== null) parts.push(fill(t.metaYear, { year: s.schoolYear }))
  parts.push(t[s.ageBand === '6-9' ? 'band_6_9' : s.ageBand === '10-17' ? 'band_10_17' : 'band_18'])
  return parts.join(' · ')
}

export function contextLabel(record: AssessmentRecord, t: ResultStrings): string {
  return t[`ctx_${record.setup.context}`]
}

export function modeLabel(record: AssessmentRecord, t: ResultStrings): string {
  const m = record.setup.sensorMode
  return t[m === 'camera-voz' ? 'mode_camera_voz' : m === 'camera' ? 'mode_camera' : m === 'voz' ? 'mode_voz' : 'mode_toque']
}

export function dateLabel(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
}
