// Phonological awareness items (ROAR-PA style, touch + audio, no speech
// recognition). The participant hears a word, sees its picture, and taps the
// one of three pictures that starts (or ends) with the same piece of sound.
// Syllable level first, then phoneme level.
//
// Itens provisórios, a validar: nouns chosen for being picturable and frequent
// in children's vocabulary; to be checked against LexPorBR Infantil and piloted.

import type { PhonologyTrial } from '../../assessment/types.ts'
import { hashString, seededRng, shuffle } from '../shared/rng.ts'

export interface Noun {
  /** Lower-case PT-BR spelling; also the id of its picture and audio cue. */
  word: string
  /** Spoken syllables, hyphen-separated (orthographic spelling of each). */
  syllables: string
  /** First phoneme, broad IPA-like symbol (c/qu → k, ç/s → s). */
  firstPhoneme: string
}

/** Every picturable noun the module uses. */
export const NOUNS = {
  bola: { word: 'bola', syllables: 'bo-la', firstPhoneme: 'b' },
  boca: { word: 'boca', syllables: 'bo-ca', firstPhoneme: 'b' },
  casa: { word: 'casa', syllables: 'ca-sa', firstPhoneme: 'k' },
  cama: { word: 'cama', syllables: 'ca-ma', firstPhoneme: 'k' },
  copo: { word: 'copo', syllables: 'co-po', firstPhoneme: 'k' },
  dado: { word: 'dado', syllables: 'da-do', firstPhoneme: 'd' },
  dedo: { word: 'dedo', syllables: 'de-do', firstPhoneme: 'd' },
  dente: { word: 'dente', syllables: 'den-te', firstPhoneme: 'd' },
  faca: { word: 'faca', syllables: 'fa-ca', firstPhoneme: 'f' },
  fogo: { word: 'fogo', syllables: 'fo-go', firstPhoneme: 'f' },
  gato: { word: 'gato', syllables: 'ga-to', firstPhoneme: 'g' },
  livro: { word: 'livro', syllables: 'li-vro', firstPhoneme: 'l' },
  lua: { word: 'lua', syllables: 'lu-a', firstPhoneme: 'l' },
  mala: { word: 'mala', syllables: 'ma-la', firstPhoneme: 'm' },
  maca: { word: 'maçã', syllables: 'ma-çã', firstPhoneme: 'm' },
  mao: { word: 'mão', syllables: 'mão', firstPhoneme: 'm' },
  mesa: { word: 'mesa', syllables: 'me-sa', firstPhoneme: 'm' },
  pato: { word: 'pato', syllables: 'pa-to', firstPhoneme: 'p' },
  peixe: { word: 'peixe', syllables: 'pei-xe', firstPhoneme: 'p' },
  sapato: { word: 'sapato', syllables: 'sa-pa-to', firstPhoneme: 's' },
  sapo: { word: 'sapo', syllables: 'sa-po', firstPhoneme: 's' },
  sino: { word: 'sino', syllables: 'si-no', firstPhoneme: 's' },
  sol: { word: 'sol', syllables: 'sol', firstPhoneme: 's' },
  vaca: { word: 'vaca', syllables: 'va-ca', firstPhoneme: 'v' },
  vaso: { word: 'vaso', syllables: 'va-so', firstPhoneme: 'v' },
} as const satisfies Record<string, Noun>

export type NounId = keyof typeof NOUNS

export interface PhonologyItem {
  id: string
  level: PhonologyTrial['level']
  task: PhonologyTrial['task']
  practice: boolean
  target: NounId
  /** The option that shares the unit with the target. */
  correct: NounId
  distractors: [NounId, NounId]
}

/**
 * The fixed sequence: practice, 4 syllable-onset, 2 syllable-rime, practice,
 * 6 phoneme-onset. 12 measured items. Phoneme items never share the first
 * syllable with the answer, so they cannot be solved at the syllable level;
 * some distractors rhyme with the target on purpose (e.g. pato / gato).
 */
export const PHONOLOGY_ITEMS: readonly PhonologyItem[] = [
  { id: 'pa-s1', level: 'silaba', task: 'inicio', practice: true, target: 'casa', correct: 'cama', distractors: ['sol', 'pato'] },
  { id: 'si-1', level: 'silaba', task: 'inicio', practice: false, target: 'bola', correct: 'boca', distractors: ['mesa', 'dedo'] },
  { id: 'si-2', level: 'silaba', task: 'inicio', practice: false, target: 'mala', correct: 'maca', distractors: ['sapo', 'lua'] },
  { id: 'si-3', level: 'silaba', task: 'inicio', practice: false, target: 'sapo', correct: 'sapato', distractors: ['dado', 'vaca'] },
  { id: 'si-4', level: 'silaba', task: 'inicio', practice: false, target: 'vaca', correct: 'vaso', distractors: ['gato', 'sino'] },
  { id: 'sf-1', level: 'silaba', task: 'fim', practice: false, target: 'gato', correct: 'pato', distractors: ['bola', 'mesa'] },
  { id: 'sf-2', level: 'silaba', task: 'fim', practice: false, target: 'boca', correct: 'faca', distractors: ['sino', 'lua'] },
  { id: 'pa-f1', level: 'fonema', task: 'inicio', practice: true, target: 'sol', correct: 'sino', distractors: ['mao', 'pato'] },
  { id: 'fi-1', level: 'fonema', task: 'inicio', practice: false, target: 'fogo', correct: 'faca', distractors: ['cama', 'lua'] },
  { id: 'fi-2', level: 'fonema', task: 'inicio', practice: false, target: 'mesa', correct: 'mao', distractors: ['sol', 'dado'] },
  { id: 'fi-3', level: 'fonema', task: 'inicio', practice: false, target: 'pato', correct: 'peixe', distractors: ['gato', 'lua'] },
  { id: 'fi-4', level: 'fonema', task: 'inicio', practice: false, target: 'dado', correct: 'dente', distractors: ['gato', 'mala'] },
  { id: 'fi-5', level: 'fonema', task: 'inicio', practice: false, target: 'lua', correct: 'livro', distractors: ['sapo', 'boca'] },
  { id: 'fi-6', level: 'fonema', task: 'inicio', practice: false, target: 'casa', correct: 'copo', distractors: ['sol', 'dedo'] },
]

export const PHONOLOGY_SEED = 20261128

/** The three options of an item in a fixed, per-item shuffled order. */
export function optionOrder(item: PhonologyItem, seed = PHONOLOGY_SEED): NounId[] {
  return shuffle([item.correct, ...item.distractors], seededRng(seed ^ hashString(item.id)))
}

export function syllablesOf(id: NounId): string[] {
  return NOUNS[id].syllables.split('-')
}

/** The unit shared by target and answer (for practice feedback), e.g. "bo" or "s". */
export function sharedUnit(item: PhonologyItem): string {
  if (item.level === 'fonema') return NOUNS[item.target].firstPhoneme
  const s = syllablesOf(item.target)
  return item.task === 'inicio' ? s[0] : s[s.length - 1]
}

/** Whether an option shares the item's unit with the target. */
export function matches(item: PhonologyItem, option: NounId): boolean {
  if (item.level === 'fonema') return NOUNS[option].firstPhoneme === NOUNS[item.target].firstPhoneme
  const a = syllablesOf(item.target)
  const b = syllablesOf(option)
  return item.task === 'inicio' ? a[0] === b[0] : a[a.length - 1] === b[b.length - 1]
}

/** A trial from a tap. */
export function phonologyTrial(item: PhonologyItem, chosen: NounId, rtMs: number): PhonologyTrial {
  return { itemId: item.id, level: item.level, task: item.task, correct: chosen === item.correct, rtMs: Math.max(0, Math.round(rtMs)) }
}
