// Provisional reference values, from the literature. None of these is a
// Brazilian norm: PT-BR norms for this battery do not exist yet, and every
// screen that uses them carries the "faixa de referência provisória" caveat
// (claims.ts → provisionalBand). Replace them with PT-BR norms (ROAR-BR,
// PARC/CAEd) when those are published, and with our own once a CEP-approved
// validation study exists (CLAUDE.md, ML validation rules).
//
// Each entry has a `reference` (roughly the typical value) and a `threshold`
// (roughly where a value stops looking typical, ~25th percentile or the
// published cut-off). Scoring maps `reference` to severity 0 and `threshold`
// to severity 0.5, so a flag starts at the threshold.

import type { AgeBand, RanKind } from '../assessment/types.ts'

export interface Band {
  reference: number
  threshold: number
}

/**
 * Word-length effect in timed lexical decision: median RT of long (3–4
 * syllable) words over short (1–2 syllable) words, correct trials only.
 * Sources: Araújo et al. 2014 (*Dyslexia*): length effects in lexical
 * decision larger in Portuguese-speaking dyslexic readers; Zoccolotti et al.
 * 2005 (Italian, transparent orthography): typical children show a small
 * length effect that shrinks with age. Values rounded, provisional.
 */
export const WORD_LENGTH_RATIO: Record<AgeBand, Band> = {
  '6-9': { reference: 1.4, threshold: 1.8 },
  '10-17': { reference: 1.25, threshold: 1.6 },
  '18+': { reference: 1.1, threshold: 1.35 },
}

/**
 * Accuracy on pseudowords in lexical decision (proportion correct).
 * Sources: ROAR-Word / ROAR-BR item sets (Yeatman et al. 2021; UFMG +
 * Stanford 2026, content validity only); pseudoword processing was the best
 * discriminator in a Brazilian sample of 75 children (UNESP, research/evidence.md).
 */
export const PSEUDOWORD_ACCURACY: Record<AgeBand, Band> = {
  '6-9': { reference: 0.85, threshold: 0.7 },
  '10-17': { reference: 0.92, threshold: 0.8 },
  '18+': { reference: 0.95, threshold: 0.85 },
}

/**
 * Phonological awareness accuracy (proportion correct, syllables + phonemes).
 * Sources: ROAR-PA (touch-only, r = 0.80 with CTOPP-2); phonemic awareness
 * d = −1.37 in dyslexic vs typical readers (Melby-Lervåg et al. 2012).
 */
export const PHONOLOGY_ACCURACY: Record<AgeBand, Band> = {
  '6-9': { reference: 0.85, threshold: 0.65 },
  '10-17': { reference: 0.92, threshold: 0.75 },
  '18+': { reference: 0.95, threshold: 0.8 },
}

/**
 * RAN, seconds per item named. Sources: Denckla & Rudel 1976 and Norton &
 * Wolf 2012 (developmental curves); CTOPP-2 norms, rounded. RAN correlates
 * r = 0.43 with reading across 137 studies (research/evidence.md).
 * Threshold = reference × 1.35.
 */
const RAN_REF: Record<'objetos' | 'simbolos', Record<AgeBand, number>> = {
  objetos: { '6-9': 1.1, '10-17': 0.8, '18+': 0.65 },
  simbolos: { '6-9': 0.6, '10-17': 0.45, '18+': 0.38 },
}
export function ranPerItemBand(kind: RanKind, band: AgeBand): Band {
  const group = kind === 'letras' || kind === 'digitos' ? 'simbolos' : 'objetos'
  const reference = RAN_REF[group][band]
  return { reference, threshold: round2(reference * 1.35) }
}

/**
 * Oral reading fluency, words correct per minute, by school year (1–9) and
 * for adults. Provisional: rounded from Brazilian school-fluency samples
 * summarised in the research dossiers [S, confirm before citing] and from
 * Hasbrouck & Tindal 2017 (English ORF norms, 50th percentile), scaled down
 * for the longer Portuguese words. Oral reading speed alone separates
 * Brazilian poor readers with AUC 0.849–0.970 (Cogo-Moreira 2023, *CoDAS*).
 * Threshold = reference × 0.7.
 */
const WCPM_BY_YEAR: Record<number, number> = { 1: 30, 2: 60, 3: 80, 4: 95, 5: 105, 6: 115, 7: 120, 8: 125, 9: 130 }
const WCPM_ADULT = 150

/** The school year the WCPM reference uses: the one given, else estimated from age. */
export function referenceYear(band: AgeBand, age: number | null, schoolYear: number | null): number | null {
  if (band === '18+') return null
  if (schoolYear !== null && schoolYear >= 1) return Math.min(9, Math.round(schoolYear))
  if (age !== null) return Math.max(1, Math.min(9, Math.round(age) - 5))
  return band === '6-9' ? 3 : 7
}

export function wcpmBand(year: number | null): Band {
  const reference = year === null ? WCPM_ADULT : (WCPM_BY_YEAR[year] ?? WCPM_ADULT)
  return { reference, threshold: Math.round(reference * 0.7) }
}

/**
 * Silent reading, words per minute: taken as ~1.1× the oral reference.
 * Provisional, no PT-BR source; complementary only (not a core domain).
 */
export function silentWpmBand(year: number | null): Band {
  const oral = wcpmBand(year).reference
  const reference = Math.round(oral * 1.1)
  return { reference, threshold: Math.round(reference * 0.7) }
}

/**
 * Eye-voice span in words (how far the eyes run ahead of the voice).
 * Sources: ~2 words in typical readers (Laubrock & Kliegl 2015); about half
 * that in dyslexic readers (De Luca et al. 2013, 16 + 16); reliability 0.77
 * in children (Bournemouth thesis). Complementary only: gaze is not the core.
 */
export const EYE_VOICE_SPAN_WORDS: Band = { reference: 2, threshold: 1 }

/**
 * ARHQ-style items, mean on 0–4. Lefly & Pennington 2000 use a cut-off of
 * 0.43 on the 0–1 normalised scale (≈ 1.72 on 0–4); the 5-item version
 * explains 5–10% of child variance (research/evidence.md). Supporting only.
 */
export const ARHQ_MEAN: Band = { reference: 1, threshold: 1.72 }

/** Teacher items, mean on 0–4. No published cut-off; provisional midpoint. Supporting only. */
export const TEACHER_MEAN: Band = { reference: 1, threshold: 2 }

/** Quality gates (CLAUDE.md: plan for 15–22 Hz, ~2–4° error). */
export const QUALITY = {
  calibrationOkDeg: 2.5,
  calibrationMaxDeg: 4,
  hzOk: 15,
  hzMin: 10,
  linesOkPct: 70,
  linesMinPct: 50,
}

function round2(x: number): number {
  return Math.round(x * 100) / 100
}
