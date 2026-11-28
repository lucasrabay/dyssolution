// Audio-cue manifest: every spoken instruction has an id, its text and an
// optional recorded file in /audio/<lang>/<id>.mp3 (self-hosted). Until a
// recording exists, the text is spoken with an on-device voice only
// (voice.localService), never a network voice.

import type { Lang } from '../../i18n/index.tsx'

export interface Cue {
  pt: string
  en: string
  /** Set to true once /audio/pt/<id>.mp3 exists. */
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
  if (cue.recorded) {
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
  const tag = lang === 'pt' ? 'pt' : 'en'
  const voice = window.speechSynthesis.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(tag))
  if (!voice) return
  const u = new SpeechSynthesisUtterance(cue[lang])
  u.voice = voice
  u.lang = voice.lang
  u.rate = 0.95
  await new Promise<void>((resolve) => {
    u.onend = () => resolve()
    u.onerror = () => resolve()
    window.speechSynthesis.speak(u)
  })
}
