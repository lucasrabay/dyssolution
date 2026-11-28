// Pieces shared by the two reading modules: the demo shortcuts, the
// "Modo apresentação" control, the soft transition screen and the question
// after each measured text.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, OperatorTools, Screen } from '../../ui/components.tsx'
import type { ComprehensionQuestion } from '../texts/index.ts'
import { createBroadcaster, openObserverWindow, type Broadcaster } from './channel.ts'

/**
 * A broadcaster to the observer window that lives as long as the component
 * (opened in an effect, so StrictMode's remount gets a fresh one). Tells the
 * observer the reading is over on unmount.
 */
export function useLazyBroadcaster(): Broadcaster {
  const ref = useRef<Broadcaster | null>(null)
  useEffect(() => {
    const b = createBroadcaster()
    ref.current = b
    return () => {
      b.send({ type: 'idle' })
      b.close()
      if (ref.current === b) ref.current = null
    }
  }, [])
  return useMemo(() => ({ send: (m) => ref.current?.send(m), close: () => {} }), [])
}
import { useReadingStrings } from './strings.ts'

/** Shift+O opens the observer window, Shift+R plays the pre-recorded session. */
export function useReadingShortcuts(handlers: { onObserver: () => void; onPrerecorded: () => void }): void {
  const ref = useRef(handlers)
  ref.current = handlers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return
      const t = e.target
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return
      if (e.key === 'O' || e.key === 'o') {
        e.preventDefault()
        ref.current.onObserver()
      } else if (e.key === 'R' || e.key === 'r') {
        e.preventDefault()
        ref.current.onPrerecorded()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

/** Opens the observer window; returns false when the browser blocked it. */
export function useObserverOpener(): { open: () => void; blocked: boolean } {
  const [blocked, setBlocked] = useState(false)
  return {
    blocked,
    open: () => setBlocked(openObserverWindow() === null),
  }
}

export function PresentationControl({ onOpen, blocked }: { onOpen: () => void; blocked: boolean }) {
  const s = useReadingStrings()
  return (
    <div className="rd-presentation">
      <Button variant="ghost" onClick={onOpen} aria-describedby="rd-presentation-hint">
        <span className="rd-presentation-icon" aria-hidden="true" /> {s.presentationMode}
      </Button>
      <p id="rd-presentation-hint" className="rd-presentation-hint">
        {blocked ? s.presentationBlocked : s.presentationHint}
      </p>
    </div>
  )
}

/**
 * "Muito bem!" between texts; the primary action takes focus. `tools` are the
 * adult's controls (replay, recalibrate), kept in a closed OperatorTools.
 */
export function Transition({ message, actions, tools }: { message: string; actions: ReactNode; tools?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('.btn-primary')?.focus()
  }, [message])
  return (
    <div ref={ref} className="rd-transition">
      <Screen title={message} actions={actions}>
        <div className="done-check" aria-hidden="true" />
      </Screen>
      {tools && <OperatorTools>{tools}</OperatorTools>}
    </div>
  )
}

/**
 * The question after a measured text. It checks the text was read, since a
 * reader whose mind wanders shows longer fixations that look like difficulty
 * (research/findings/D-E-test-text.md). The reader never learns whether the
 * answer was right.
 */
export function ComprehensionCheck({ question, onAnswer }: { question: ComprehensionQuestion; onAnswer: (correct: boolean) => void }) {
  const s = useReadingStrings()
  // The number keys answer too, so the whole session runs from the keyboard.
  const answer = useRef(onAnswer)
  answer.current = onAnswer
  const done = useRef(false)
  const pick = (i: number) => {
    if (done.current) return
    done.current = true
    answer.current(i === question.answer)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const i = Number(e.key) - 1
      if (Number.isInteger(i) && i >= 0 && i < question.options.length) {
        e.preventDefault()
        pick(i)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [question])
  return (
    <Screen title={question.prompt} lead={s.questionLead}>
      <div className="rd-question-options">
        {question.options.map((option, i) => (
          <Button key={option} variant="secondary" onClick={() => pick(i)} className="rd-question-option">
            <kbd className="rd-question-key" aria-hidden="true">{i + 1}</kbd>
            <span>{option}</span>
          </Button>
        ))}
      </div>
      <p className="rd-question-hint">{s.questionKeys}</p>
    </Screen>
  )
}
