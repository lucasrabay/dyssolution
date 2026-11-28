// Every spoken instruction of the task modules, registered in the audio-cue
// manifest (lib/audio/cues.ts). Until recordings exist in /audio/<lang>/<id>.mp3,
// they are spoken by an on-device voice only. Stimulus words stay in PT-BR in
// both languages: they are the instrument.

import { CUES, defineCues, playCue, type Cue } from '../../../lib/audio/cues.ts'
import type { Lang } from '../../../i18n/index.tsx'
import { NOUNS } from '../phonology/items.ts'
import { RAN_SETS } from '../ran/grid.ts'

export const MODULE_CUES = defineCues({
  'modules.transition': { pt: 'Muito bem! Vamos para a próxima.', en: "Well done! Let's go to the next one." },
  'modules.encourage': { pt: 'Você está indo muito bem. Continue assim!', en: "You're doing great. Keep going!" },

  'phonology.intro.infantil': {
    pt: 'Vamos brincar com os sons das palavras! Você vai ouvir uma palavra e ver três figuras. Toque na figura que começa igual.',
    en: "Let's play with the sounds of words! You will hear a word and see three pictures. Tap the picture that starts the same way.",
  },
  'phonology.intro.juvenil': {
    pt: 'Você vai ouvir uma palavra e ver três figuras. Toque na figura que começa com o mesmo som.',
    en: 'You will hear a word and see three pictures. Tap the picture that starts with the same sound.',
  },
  'phonology.intro.adulto': {
    pt: 'Você vai ouvir uma palavra e ver três figuras. Toque na figura cujo nome começa com o mesmo som.',
    en: 'You will hear a word and see three pictures. Tap the picture whose name starts with the same sound.',
  },
  'phonology.block.silaba-inicio': {
    pt: 'Escute a palavra e o nome das figuras. Toque na que começa com o mesmo pedacinho.',
    en: 'Listen to the word and to the names of the pictures. Tap the one that starts with the same chunk.',
  },
  'phonology.block.silaba-fim': {
    pt: 'Agora mudou: toque na figura que termina com o mesmo pedacinho. Bolo e galo terminam igual: lo.',
    en: 'Now it changes: tap the picture that ends with the same chunk. Bolo and galo end the same: lo.',
  },
  'phonology.block.fonema-inicio': {
    pt: 'Agora, preste atenção só no primeiro som da palavra. Toque na figura que começa com o mesmo som.',
    en: 'Now listen only to the first sound of the word. Tap the picture that starts with the same sound.',
  },
  'phonology.practice.right': { pt: 'Isso mesmo!', en: "That's right!" },
  'phonology.practice.wrong': { pt: 'Quase! Olhe esta aqui.', en: 'Almost! Look at this one.' },

  'ran.intro.infantil': {
    pt: 'Agora você vai dizer em voz alta o nome das figuras, o mais rápido que conseguir, sem pular nenhuma.',
    en: 'Now you will say the names of the pictures out loud, as fast as you can, without skipping any.',
  },
  'ran.intro.juvenil': {
    pt: 'Você vai dizer em voz alta o nome de cada item da grade, o mais rápido que conseguir, sem pular nenhum.',
    en: 'You will say the name of each item in the grid out loud, as fast as you can, without skipping any.',
  },
  'ran.intro.adulto': {
    pt: 'Diga em voz alta o nome de cada item da grade, o mais rápido possível, sem pular nenhum.',
    en: 'Say the name of each item in the grid out loud, as fast as possible, without skipping any.',
  },
  'ran.practice': { pt: 'Primeiro, diga o nome de cada um destes.', en: 'First, say the name of each of these.' },
  'ran.ready': {
    pt: 'Agora vai aparecer a grade. Comece pela primeira linha, da esquerda para a direita. Se errar, continue.',
    en: 'Now the grid will appear. Start at the first row, from left to right. If you make a mistake, keep going.',
  },
  'ran.retry': {
    pt: 'Não consegui ouvir sua voz. Vamos tentar de novo, falando um pouco mais alto.',
    en: "I couldn't hear your voice. Let's try again, speaking a little louder.",
  },

  'lexical.intro.infantil': {
    pt: 'Vai aparecer uma palavra. Algumas existem, outras foram inventadas. Se a palavra existe, toque em Sim. Se foi inventada, toque em Não.',
    en: 'A word will appear. Some are real, some are made up. If the word is real, tap Yes. If it is made up, tap No.',
  },
  'lexical.intro.juvenil': {
    pt: 'Vai aparecer uma palavra. Se ela existe em português, toque em Sim. Se foi inventada, toque em Não. Responda rápido, mas com atenção.',
    en: 'A word will appear. If it is a real Portuguese word, tap Yes. If it is made up, tap No. Answer quickly but carefully.',
  },
  'lexical.intro.adulto': {
    pt: 'Decida se cada sequência de letras é uma palavra do português. Responda rápido, mas com atenção.',
    en: 'Decide whether each string of letters is a Portuguese word. Answer quickly but carefully.',
  },
  'lexical.practice.word': { pt: 'Isso. Essa palavra existe.', en: 'Right. That word is real.' },
  'lexical.practice.pseudo': { pt: 'Essa palavra foi inventada. Ela não existe.', en: 'That word was made up. It is not real.' },
  'lexical.start': { pt: 'Agora é para valer. Responda rápido, mas com atenção.', en: 'Now for real. Answer quickly but carefully.' },
})

function names(ids: readonly string[]): string {
  return ids.join(', ')
}

/** The stimulus words, in PT-BR in both languages. */
export const WORD_CUES = defineCues(
  Object.fromEntries(Object.entries(NOUNS).map(([id, n]) => [`phonology.word.${id}`, { pt: n.word, en: n.word } satisfies Cue])),
)

/** The names of the RAN symbols taught in the practice row (objects and colours only). */
export const RAN_NAME_CUES = defineCues({
  'ran.names.objetos': { pt: names(RAN_SETS.objetos.map((s) => s.name)), en: names(RAN_SETS.objetos.map((s) => s.name)) },
  'ran.names.cores': { pt: names(RAN_SETS.cores.map((s) => s.name)), en: names(RAN_SETS.cores.map((s) => s.name)) },
})

export type ModuleCueId = keyof typeof MODULE_CUES

/** Wait until the browser has listed its voices (Chrome loads them late), at most `ms`. */
let voicesWaited: Promise<void> | null = null
export function voicesReady(ms = 600): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve()
  if (window.speechSynthesis.getVoices().length > 0) return Promise.resolve()
  // Wait once per page: a device without voices should not delay every item.
  voicesWaited ??= new Promise((resolve) => {
    const done = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', done)
      resolve()
    }
    window.speechSynthesis.addEventListener('voiceschanged', done)
    setTimeout(done, ms)
  })
  return voicesWaited
}

/**
 * Speak cues one after the other with a short gap. `isCancelled` is checked
 * between cues so a screen that unmounts stops the sequence.
 */
export async function playCues(ids: readonly string[], lang: Lang, isCancelled: () => boolean, gapMs = 250): Promise<void> {
  await voicesReady()
  for (const id of ids) {
    if (isCancelled()) return
    // Some on-device voices never fire `end`; never let a cue block the task.
    const text = CUES[id]?.[lang] ?? ''
    await Promise.race([playCue(id, lang), new Promise((r) => setTimeout(r, 1500 + text.length * 90))])
    if (gapMs > 0) await new Promise((r) => setTimeout(r, gapMs))
  }
}
