// Overlays that play finished readings through the observer view, inside the
// reading tab: the instant replay after each text (single-screen demos) and
// the pre-recorded fallback (Shift+R).

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { fill, useLang } from '../../i18n/index.tsx'
import { Button } from '../../ui/components.tsx'
import type { OralReadingResult } from '../assessment/types.ts'
import { ObserverView } from './ObserverView.tsx'
import { playPrerecorded, prerecordedOralResult } from './playPrerecorded.ts'
import { playTraces, type PlayItem, type Player } from './player.ts'
import { useReadingStrings } from './strings.ts'

/** Speed of the instant replay. */
export const REPLAY_SPEED = 2.5

function Overlay({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [])
  return (
    <div ref={ref} tabIndex={-1} className="rd-overlay" role="dialog" aria-modal="true" aria-label={label}>
      {children}
    </div>
  )
}

/** Plays a list of traces once, sped up, with no numbers (a participant may be watching). */
export function InstantReplay({ items, onClose }: { items: PlayItem[]; onClose: () => void }) {
  const s = useReadingStrings()
  const [round, setRound] = useState(0)
  const [player, setPlayer] = useState<Player | null>(null)
  useEffect(() => {
    const p = playTraces(items, { speed: REPLAY_SPEED, broadcast: false })
    setPlayer(p)
    return () => p.stop()
  }, [items, round])
  return (
    <Overlay label={s.replay} onClose={onClose}>
      {player && (
        <ObserverView
          key={round}
          source={player.source}
          variant="overlay"
          showNumbers={false}
          controls={
            <span className="rd-obs-controls">
              <span className="rd-obs-speed">{fill(s.replaySpeed, { x: String(REPLAY_SPEED).replace('.', ',') })}</span>
              <Button variant="secondary" onClick={() => setRound((r) => r + 1)}>{s.replayAgain}</Button>
              <Button onClick={onClose}>{s.close}</Button>
            </span>
          }
        />
      )}
    </Overlay>
  )
}

/**
 * The pre-recorded session, in this tab and in any open observer window. With
 * `onUse`, offers to continue the flow with its (simulated) result.
 */
export function PrerecordedOverlay({ onClose, onUse }: { onClose: () => void; onUse?: (r: OralReadingResult) => void }) {
  const s = useReadingStrings()
  const { lang } = useLang()
  const [round, setRound] = useState(0)
  const [player, setPlayer] = useState<ReturnType<typeof playPrerecorded> | null>(null)
  useEffect(() => {
    const p = playPrerecorded({ lang })
    setPlayer(p)
    return () => p.stop()
  }, [lang, round])
  const use = async () => {
    if (!player || !onUse) return
    const sess = await player.session
    player.stop()
    onUse(prerecordedOralResult(sess))
  }
  return (
    <Overlay label={s.prerecorded} onClose={onClose}>
      {player && (
        <ObserverView
          key={round}
          source={player.source}
          variant="overlay"
          showNumbers
          idle={<p className="rd-obs-wait">{s.loading}</p>}
          controls={
            <span className="rd-obs-controls">
              <Button variant="secondary" onClick={() => setRound((r) => r + 1)}>{s.replayAgain}</Button>
              {onUse && <Button variant="secondary" onClick={() => void use()}>{s.useSession}</Button>}
              <Button onClick={onClose}>{s.close}</Button>
            </span>
          }
        />
      )}
    </Overlay>
  )
}
