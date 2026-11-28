// The shared skeleton of every task module: intro (voice + one picture) →
// practice → measured items → soft transition. Participant surfaces only show
// instructions and encouragement, never speed, errors or scores.

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { stopCue } from '../../../lib/audio/cues.ts'
import { defineStrings, useLang } from '../../../i18n/index.tsx'
import { Button } from '../../../ui/components.tsx'
import type { Skin } from './skin.ts'
import { playCues } from './cues.ts'
import '../modules.css'

export const useShared = defineStrings('modules.shared', {
  pt: {
    listenAgain: 'Ouvir de novo',
    start: 'Começar',
    continue: 'Continuar',
    ready: 'Estou pronto',
    transition: 'Muito bem! Vamos para a próxima.',
    encourage: 'Você está indo muito bem. Continue assim!',
    practice: 'Treino',
    progress: 'Progresso',
  },
  en: {
    listenAgain: 'Listen again',
    start: 'Start',
    continue: 'Continue',
    ready: "I'm ready",
    transition: "Well done! Let's go to the next one.",
    encourage: "You're doing great. Keep going!",
    practice: 'Practice',
    progress: 'Progress',
  },
})

/** Speak cues from a component; stops when it unmounts or speaks again. */
export function useSpeaker() {
  const { lang } = useLang()
  const token = useRef(0)
  useEffect(
    () => () => {
      token.current++
      stopCue()
    },
    [],
  )
  return useCallback(
    (ids: readonly string[]) => {
      const mine = ++token.current
      return playCues(ids, lang, () => token.current !== mine)
    },
    [lang],
  )
}

/** When the module started and how long it has run. */
export function useModuleClock() {
  const [clock] = useState(() => ({ startedAt: new Date().toISOString(), t0: performance.now() }))
  return { startedAt: clock.startedAt, elapsed: () => performance.now() - clock.t0 }
}

/** Root of a participant module: applies the age skin (letter case, playfulness). */
export function ModuleStage({ skin, name, children }: { skin: Skin; name: string; children: ReactNode }) {
  return (
    <section className={`mod mod-${name} tone-${skin.tone} ${skin.upper ? 'is-upper' : ''}`} lang="pt-BR">
      {children}
    </section>
  )
}

/** Intro: one picture, one instruction spoken on arrival, and a start button. */
export function IntroScreen({ title, lead, art, cue, onStart, startLabel }: { title: string; lead: string; art: ReactNode; cue: string; onStart: () => void; startLabel?: string }) {
  const s = useShared()
  const speak = useSpeaker()
  useEffect(() => {
    void speak([cue])
  }, [speak, cue])
  return (
    <div className="mod-screen mod-intro">
      <div className="mod-art">{art}</div>
      <h1 className="mod-title">{title}</h1>
      <p className="mod-lead">{lead}</p>
      <div className="mod-actions">
        <Button variant="secondary" onClick={() => void speak([cue])}>
          <SpeakerIcon /> {s.listenAgain}
        </Button>
        <Button onClick={onStart} autoFocus>
          {startLabel ?? s.start}
        </Button>
      </div>
    </div>
  )
}

/** A short instruction between blocks (e.g. "now listen to the end of the word"). */
export function BlockScreen({ title, lead, cue, onContinue }: { title: string; lead: string; cue: string; onContinue: () => void }) {
  const s = useShared()
  const speak = useSpeaker()
  useEffect(() => {
    void speak([cue])
  }, [speak, cue])
  return (
    <div className="mod-screen mod-block">
      <h1 className="mod-title">{title}</h1>
      <p className="mod-lead">{lead}</p>
      <div className="mod-actions">
        <Button variant="secondary" onClick={() => void speak([cue])}>
          <SpeakerIcon /> {s.listenAgain}
        </Button>
        <Button onClick={onContinue} autoFocus>
          {s.continue}
        </Button>
      </div>
    </div>
  )
}

/** "Muito bem! Vamos para a próxima." — moves on by itself after the cue. */
export function TransitionScreen({ onDone }: { onDone: () => void }) {
  const s = useShared()
  const speak = useSpeaker()
  const done = useRef(false)
  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    onDone()
  }, [onDone])
  useEffect(() => {
    let alive = true
    const min = new Promise((r) => setTimeout(r, 1600))
    void Promise.all([speak(['modules.transition']), min]).then(() => {
      if (alive) finish()
    })
    return () => {
      alive = false
    }
  }, [speak, finish])
  return (
    <div className="mod-screen mod-transition" role="status">
      <CheckBadge />
      <p className="mod-title">{s.transition}</p>
      <div className="mod-actions">
        <Button onClick={finish} autoFocus>
          {s.continue}
        </Button>
      </div>
    </div>
  )
}

/** Item progress as a thin bar: position in the task, never accuracy. */
export function Progress({ done, total }: { done: number; total: number }) {
  const s = useShared()
  return (
    <div className="mod-progress" role="progressbar" aria-label={s.progress} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <div className="mod-progress-fill" style={{ width: `${total ? (100 * done) / total : 0}%` }} />
    </div>
  )
}

export function SpeakerIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function CheckBadge() {
  return (
    <svg className="mod-check" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30" />
      <path d="M19 33l9 9 17-19" />
    </svg>
  )
}
