// Age skin: age changes the register of the copy, how playful the pictures are
// and the letter case. It never changes the layout of the measurement screens
// (docs/ux-brief.md §3).

import type { Setup } from '../../assessment/types.ts'

export type Tone = 'infantil' | 'juvenil' | 'adulto'

export interface Skin {
  tone: Tone
  /** CAIXA ALTA (letra bastão) for early readers. */
  upper: boolean
  /** Game framing ("vamos jogar") only for children. */
  gameFraming: boolean
  /** Decorative extras in the intro pictures. */
  playfulArt: boolean
}

type AgeFields = Pick<Setup, 'ageBand' | 'age' | 'schoolYear'>

/**
 * Upper case when the reader is younger than 8. When the age is unknown, a
 * school year of 1 or 2 means upper case; with neither known, the 6–9 band
 * gets upper case, because every early reader can read letra bastão while not
 * every one can read lower case yet.
 */
export function usesUpperCase(setup: AgeFields): boolean {
  if (setup.age !== null) return setup.age < 8
  if (setup.schoolYear !== null) return setup.schoolYear <= 2
  return setup.ageBand === '6-9'
}

export function skinFor(setup: AgeFields): Skin {
  const tone: Tone = setup.ageBand === '6-9' ? 'infantil' : setup.ageBand === '10-17' ? 'juvenil' : 'adulto'
  return {
    tone,
    upper: usesUpperCase(setup),
    gameFraming: tone === 'infantil',
    playfulArt: tone === 'infantil',
  }
}

/** Pick the variant for a tone. */
export function byTone<T>(tone: Tone, variants: Record<Tone, T>): T {
  return variants[tone]
}

/** Text as the participant sees it: upper case for early readers (PT-BR casing). */
export function displayCase(text: string, skin: Pick<Skin, 'upper'>): string {
  return skin.upper ? text.toLocaleUpperCase('pt-BR') : text
}
