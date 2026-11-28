// Picks the texts for a reader and applies the letter case: CAIXA ALTA (letra
// bastão) for children under 8, ordinary case from 8 on (docs/ux-brief.md §3).
// When the age was not given, the school year stands in: 1º and 2º ano read
// in capitals. The case variant gets its own id, since it is a different
// stimulus.

import type { ReadingText } from '@dyssolution/gaze'
import type { AgeBand, Setup } from '../assessment/types.ts'
import { READING_TEXTS, TEXT_TITLES, type TextSet } from './texts.ts'

export function usesCapitals(setup: Pick<Setup, 'age' | 'schoolYear' | 'ageBand'>): boolean {
  if (setup.age !== null) return setup.age < 8
  if (setup.ageBand !== '6-9') return false
  return setup.schoolYear !== null && setup.schoolYear <= 2
}

export const CAPITALS_SUFFIX = '.caixa-alta'

export function toCapitals(text: ReadingText): ReadingText {
  return { ...text, id: text.id + CAPITALS_SUFFIX, lines: text.lines.map((l) => l.toLocaleUpperCase('pt-BR')) }
}

export function textsForBand(band: AgeBand, capitals = false): TextSet {
  const set = READING_TEXTS[band]
  if (!capitals) return set
  return {
    warmup: toCapitals(set.warmup),
    oral: [toCapitals(set.oral[0]), toCapitals(set.oral[1]), toCapitals(set.oral[2])],
    silent: toCapitals(set.silent),
  }
}

/** The texts this reader gets: their age band, in the right letter case. */
export function pickTexts(setup: Pick<Setup, 'age' | 'schoolYear' | 'ageBand'>): TextSet {
  return textsForBand(setup.ageBand, usesCapitals(setup))
}

/** Operator-facing title of a text (either case variant). */
export function textTitle(id: string, lang: 'pt' | 'en'): string {
  const base = id.endsWith(CAPITALS_SUFFIX) ? id.slice(0, -CAPITALS_SUFFIX.length) : id
  return TEXT_TITLES[base]?.[lang] ?? base
}
