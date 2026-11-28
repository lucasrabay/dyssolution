// Enter moves the assessment on. On a reading screen it ends the screen
// (features/session/ReadingDone.tsx); everywhere else it presses the screen's
// one primary button, so nobody has to reach for the mouse.

import { useEffect, useRef } from 'react'

/** True when Enter should be left to the browser: typing, or a focused control that handles it. */
function nativeTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false
  return t.isContentEditable || t.closest('input, textarea, select, button, a[href], [role="button"], [role="radio"], [role="option"]') !== null
}

/** A plain Enter: no modifier, not held down, not composing text. */
export function isPlainEnter(e: KeyboardEvent): boolean {
  return e.key === 'Enter' && !e.repeat && !e.isComposing && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey
}

/** Calls `handler` on a plain Enter while `enabled`. */
export function useEnterKey(handler: () => void, enabled = true): void {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (!isPlainEnter(e) || e.defaultPrevented || nativeTarget(e.target)) return
      e.preventDefault()
      ref.current()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [enabled])
}

/**
 * The screen's primary action, when there is exactly one enabled and visible
 * inside `root`. Screens that must not be passed with a key (consent, the
 * result) mark themselves `data-enter="off"`; a reading screen handles Enter itself.
 */
export function primaryAction(root: ParentNode): HTMLButtonElement | null {
  if (root.querySelector('.reading-stage, [data-enter="off"]')) return null
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('button.btn-primary')].filter(
    (b) => !b.disabled && b.getClientRects().length > 0,
  )
  return buttons.length === 1 ? buttons[0] : null
}
