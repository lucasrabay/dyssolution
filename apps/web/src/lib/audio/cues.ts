// Audio-cue manifest: every spoken instruction has an id, its text and an
// optional recorded file in /audio/<lang>/<id>.mp3 (self-hosted). Until a
// recording exists, the text is spoken with an on-device voice only
// (voice.localService), never a network voice, and never one of the
// novelty voices: pickVoice() prefers natural, soft voices.

import type { Lang } from '../../i18n/index.tsx'
import { RECORDED } from './recorded.ts'

export interface Cue {
  pt: string
  en: string
  /** @deprecated recordings are found by `npm run voice` (./recorded.ts). */
  recorded?: boolean
}

export const CUES: Record<string, Cue> = {}

/** Register cues from a feature; ids are prefixed by feature, e.g. 'lexical.intro'. */
export function defineCues<K extends string>(cues: Record<K, Cue>): Record<K, Cue> {
  Object.assign(CUES, cues)
  return cues
}

let current: HTMLAudioElement | null = null

export function stopCue(): void {
  current?.pause()
  current = null
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}

/** Speak a cue; resolves when it ends. Never throws: silence is acceptable. */
export async function playCue(id: string, lang: Lang): Promise<void> {
  const cue = CUES[id]
  if (!cue) return
  stopCue()
  // A human recording (decision 0009) always wins over a synthetic voice.
  if (RECORDED.has(`${lang}/${id}`) || cue.recorded) {
    const audio = new Audio(`/audio/${lang}/${id}.mp3`)
    current = audio
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve()
      audio.onerror = () => resolve()
      audio.play().catch(() => resolve())
    })
    return
  }
  if (!('speechSynthesis' in window)) return
  const voice = pickVoice(await voices(), lang)
  // No pleasant voice on this device: stay silent. The screen shows the same words.
  if (!voice) return
  const u = new SpeechSynthesisUtterance(cue[lang])
  u.voice = voice
  u.lang = voice.lang
  u.rate = 0.88
  u.pitch = 1
  u.volume = 0.9
  await new Promise<void>((resolve) => {
    u.onend = () => resolve()
    u.onerror = () => resolve()
    window.speechSynthesis.speak(u)
  })
}

/** The device's voices; Chrome fills the list a moment after load. */
function voices(): Promise<SpeechSynthesisVoice[]> {
  const now = window.speechSynthesis.getVoices()
  if (now.length) return Promise.resolve(now)
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices())
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, 1500)
  })
}

export interface VoiceLike {
  name: string
  lang: string
  localService: boolean
}

/**
 * Novelty and robotic voices (macOS ships many, and Chrome lists them first):
 * never used. Names in English and as Chrome localizes them.
 */
const ROBOTIC =
  /\b(eddy|flo|grandma|grandpa|vov[óô]|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|fred|good news|jester|junior|kathy|organ|superstar|ralph|trinoids|whisper|zarvox|novelty)\b/i

/** Natural, soft voices, best first. Premium/Enhanced/Natural variants rank above all. */
const SOFT: Record<Lang, RegExp[]> = {
  pt: [/luciana/i, /francisca/i, /thalita/i, /fernanda/i, /maria/i, /helo[íi]sa/i, /felipe/i, /daniel/i],
  en: [/samantha/i, /ava/i, /allison/i, /zoe/i, /susan/i, /jenny/i, /aria/i, /zira/i, /karen/i, /moira/i],
}

/**
 * The voice to speak with: on-device only (never a network voice), never a
 * novelty voice, natural and soft first. Null when nothing pleasant exists.
 */
export function pickVoice<V extends VoiceLike>(all: V[], lang: Lang): V | null {
  const tag = lang === 'pt' ? 'pt' : 'en'
  const exact = lang === 'pt' ? 'pt-br' : 'en-us'
  const score = (v: V): number => {
    let s = 0
    if (/premium|enhanced|aprimorad|natural|neural/i.test(v.name)) s += 100
    const i = SOFT[lang].findIndex((r) => r.test(v.name))
    if (i >= 0) s += 50 - i
    if (v.lang.toLowerCase().replace('_', '-') === exact) s += 5
    return s
  }
  const ok = all.filter((v) => v.localService && v.lang.toLowerCase().startsWith(tag) && !ROBOTIC.test(v.name))
  ok.sort((a, b) => score(b) - score(a))
  return ok[0] ?? null
}
