// Timed lexical decision: "Essa palavra existe?". Real PT-BR words and
// pseudowords built by hand to follow PT-BR phonotactics (legal onsets such as
// br/fl/gl/pl/tr, codas only l/r/s/z/nasal), balanced over 1–4 syllables and
// matched in letter length within each syllable count. The slope of time over
// length is the word-length effect.
//
// ITENS PROVISÓRIOS, A VALIDAR COM LEXPORBR: word frequency (LexPorBR Infantil)
// and pseudoword neighbourhood still have to be checked, then piloted.

import type { AgeBand, LexicalTrial } from '../../assessment/types.ts'
import { seededRng, shuffle } from '../shared/rng.ts'

export interface LexicalItem {
  /** Lower-case spelling, hyphenated by spoken syllable. */
  spelled: string
  isWord: boolean
  /** 'base' runs for everyone; 'adulto' is added for 18+. */
  set: 'base' | 'adulto'
}

function w(spelled: string, set: LexicalItem['set'] = 'base'): LexicalItem {
  return { spelled, isWord: true, set }
}
function p(spelled: string, set: LexicalItem['set'] = 'base'): LexicalItem {
  return { spelled, isWord: false, set }
}

/** Itens provisórios, a validar com LexPorBR. */
export const LEXICAL_ITEMS: readonly LexicalItem[] = [
  // 1 syllable
  w('sol'), w('mar'), w('pão'), w('flor'), w('luz'), w('trem', 'adulto'), w('cruz', 'adulto'),
  p('fol'), p('ner'), p('brel'), p('fliz'), p('zur'), p('plar', 'adulto'), p('trus', 'adulto'),
  // 2 syllables
  w('ca-sa'), w('bo-la'), w('ga-to'), w('me-sa'), w('li-vro'), w('fru-ta', 'adulto'), w('chu-va', 'adulto'), w('fes-ta', 'adulto'),
  p('la-po'), p('da-fe'), p('nu-ga'), p('fi-vro'), p('se-fo'), p('gle-pa', 'adulto'), p('chu-mo', 'adulto'), p('von-te', 'adulto'),
  // 3 syllables
  w('sa-pa-to'), w('ja-ne-la'), w('bo-ne-ca'), w('me-ni-no'), w('ca-va-lo'), w('ca-der-no', 'adulto'), w('es-co-la', 'adulto'), w('pa-la-vra', 'adulto'),
  p('la-mo-ca'), p('te-ni-po'), p('sa-bu-to'), p('fa-de-la'), p('cu-ri-me'), p('pan-de-co', 'adulto'), p('bor-te-la', 'adulto'), p('gri-pa-no', 'adulto'),
  // 4 syllables
  w('bor-bo-le-ta'), w('te-le-fo-ne'), w('bi-ci-cle-ta'), w('cho-co-la-te'), w('te-le-vi-são'), w('ge-la-dei-ra', 'adulto'), w('a-ba-ca-xi', 'adulto'),
  p('mar-le-do-ca'), p('ti-ra-bur-no'), p('se-po-li-na'), p('fu-ri-ca-mo'), p('da-bro-ne-la'), p('ja-ca-li-po', 'adulto'), p('bre-mo-ti-na', 'adulto'),
]

/** Two practice items with feedback, never scored. */
export const LEXICAL_PRACTICE: readonly LexicalItem[] = [w('pa-to'), p('mu-bo')]

export const LEXICAL_SEED = 20261128

export interface LexicalStimulus {
  item: string
  isWord: boolean
  syllables: number
  letters: number
}

export function toStimulus(it: LexicalItem): LexicalStimulus {
  const item = it.spelled.replace(/-/g, '')
  return { item, isWord: it.isWord, syllables: it.spelled.split('-').length, letters: Array.from(item.normalize('NFC')).length }
}

/** Longest run of same-lexicality items allowed in a row. */
export const MAX_RUN = 3

export function longestRun(list: readonly LexicalStimulus[]): number {
  let best = 0
  let run = 0
  for (let i = 0; i < list.length; i++) {
    run = i > 0 && list[i].isWord === list[i - 1].isWord ? run + 1 : 1
    best = Math.max(best, run)
  }
  return best
}

/**
 * The measured list for an age band in a fixed order per seed: 40 items for
 * 6–17, 60 for 18+, with no more than MAX_RUN words or pseudowords in a row.
 */
export function lexicalList(ageBand: AgeBand, seed = LEXICAL_SEED): LexicalStimulus[] {
  const pool = LEXICAL_ITEMS.filter((i) => i.set === 'base' || ageBand === '18+').map(toStimulus)
  const rng = seededRng(seed)
  for (let attempt = 0; attempt < 1000; attempt++) {
    const order = shuffle(pool, rng)
    if (longestRun(order) <= MAX_RUN) return order
  }
  return shuffle(pool, rng)
}

export function lexicalPractice(): LexicalStimulus[] {
  return LEXICAL_PRACTICE.map(toStimulus)
}

/** A trial from an answer; `answeredWord` null means no answer before the time limit. */
export function lexicalTrial(s: LexicalStimulus, answeredWord: boolean | null, rtMs: number | null): LexicalTrial {
  return {
    item: s.item,
    isWord: s.isWord,
    syllables: s.syllables,
    letters: s.letters,
    answeredWord,
    correct: answeredWord !== null && answeredWord === s.isWord,
    rtMs: answeredWord === null || rtMs === null ? null : Math.max(0, Math.round(rtMs)),
  }
}

