// How a reader ends a reading screen: Enter. A button at the edge of the
// screen pulls the eyes (and the mouse) away from the text in the middle of
// the gaze measurement, so the screen shows a quiet hint instead. On a touch
// screen, with no keyboard, the hint is a quiet button.

import { useEffect, useState } from 'react'
import { useEnterKey } from '../../ui/enter.ts'
import { useSessionStrings } from './strings.ts'

const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

export function ReadingDone({ onDone }: { onDone: () => void }) {
  const s = useSessionStrings()
  const [touch, setTouch] = useState(coarse)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const q = matchMedia('(pointer: coarse)')
    const on = () => setTouch(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  useEnterKey(onDone)
  if (touch) {
    return (
      <button type="button" className="reading-done-touch" onClick={onDone}>
        {s.readDone}
      </button>
    )
  }
  return (
    <p className="reading-done-hint">
      <kbd>Enter</kbd> {s.readDoneHint}
    </p>
  )
}
