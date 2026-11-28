// Picks the texts for a reader and applies the letter case.
//
// The set follows the school year, not only the age band, because reading
// changes fast from one year to the next (docs/decisions/0006-three-age-bands.md):
//   6-9 band    3º ano (or no year given) → grade3; 4º ano → grades4to5
//   10-17 band  5º ano → grades4to5; 6º ano on (or no year given) → teens
//   18+         adults
// 1º and 2º ano are not offered by the setup any more. CAIXA ALTA (letra
// bastão) stays for a reader under 8 or in 1º–2º ano, should one reach here;
// the case variant gets its own id, since it is a different stimulus.

import type { ReadingText } from '@dyssolution/gaze'
import type { Setup } from '../assessment/types.ts'
import { READING_TEXTS, SCREEN_MARK, TEXT_TITLES, type MeasuredText, type TextSet, type TextSetId } from './texts.ts'

type Reader = Pick<Setup, 'age' | 'schoolYear' | 'ageBand'>

export function textSetFor(setup: Pick<Setup, 'ageBand' | 'schoolYear'>): TextSetId {
  const year = setup.schoolYear
  if (setup.ageBand === '18+') return 'adults'
  if (setup.ageBand === '6-9') return year !== null && year >= 4 ? 'grades4to5' : 'grade3'
  return year !== null && year <= 5 ? 'grades4to5' : 'teens'
}

export function usesCapitals(setup: Reader): boolean {
  if (setup.age !== null) return setup.age < 8
  if (setup.ageBand !== '6-9') return false
  return setup.schoolYear !== null && setup.schoolYear <= 2
}

export const CAPITALS_SUFFIX = '.caixa-alta'

export function toCapitals(text: ReadingText): ReadingText {
  return { ...text, id: text.id + CAPITALS_SUFFIX, lines: text.lines.map((l) => l.toLocaleUpperCase('pt-BR')) }
}

function measuredToCapitals(text: MeasuredText): MeasuredText {
  return { ...text, id: text.id + CAPITALS_SUFFIX, screens: text.screens.map(toCapitals) }
}

export function textsForSet(id: TextSetId, capitals = false): TextSet {
  const set = READING_TEXTS[id]
  if (!capitals) return set
  return {
    id: set.id,
    warmup: toCapitals(set.warmup),
    oral: [measuredToCapitals(set.oral[0]), measuredToCapitals(set.oral[1]), measuredToCapitals(set.oral[2])],
    silent: measuredToCapitals(set.silent),
  }
}

/** The texts this reader gets: the set for their band and school year, in the right letter case. */
export function pickTexts(setup: Reader): TextSet {
  return textsForSet(textSetFor(setup), usesCapitals(setup))
}

/** The id of the text a screen belongs to (a warm-up or text id is returned as it is). */
export function baseTextId(id: string): string {
  const plain = id.endsWith(CAPITALS_SUFFIX) ? id.slice(0, -CAPITALS_SUFFIX.length) : id
  const mark = plain.lastIndexOf(SCREEN_MARK)
  return mark === -1 ? plain : plain.slice(0, mark)
}

/** Operator-facing title of a text, of one of its screens, or of either case variant. */
export function textTitle(id: string, lang: 'pt' | 'en'): string {
  const base = baseTextId(id)
  return TEXT_TITLES[base]?.[lang] ?? base
}
