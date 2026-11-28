// Leitura silenciosa: one text read with the eyes only, in the gaze session.
// Line-level measures only; assignableLinePct from the unassigned fixations
// (./result.ts).

import { useEffect, useMemo, useState } from 'react'
import { useLang } from '../../i18n/index.tsx'
import { playCue, stopCue } from '../../lib/audio/cues.ts'
import { Button, Screen } from '../../ui/components.tsx'
import type { SilentReadingResult } from '../assessment/types.ts'
import type { ModuleProps } from '../modules/types.ts'
import { pickTexts, textTitle } from '../texts/index.ts'
import { LiveReading, type LiveFinish } from './LiveReading.tsx'
import { InstantReplay, PrerecordedOverlay } from './Playback.tsx'
import type { PlayItem } from './player.ts'
import { assignableLinePct, textResult } from './result.ts'
import { PresentationControl, Transition, useLazyBroadcaster, useObserverOpener, useReadingShortcuts } from './shared.tsx'
import { useReadingStrings } from './strings.ts'
import { rememberTrace } from './traceStore.ts'
import './reading.css'

type Phase = { k: 'intro' } | { k: 'reading' } | { k: 'done'; result: SilentReadingResult; item: PlayItem } | { k: 'unmeasurable'; reason: string }

export function SilentReadingModule({ setup, onDone, onSkip }: ModuleProps<SilentReadingResult>) {
  const s = useReadingStrings()
  const { lang } = useLang()
  const text = useMemo(() => pickTexts(setup).silent, [setup])
  const [phase, setPhase] = useState<Phase>({ k: 'intro' })
  const [startedAt, setStartedAt] = useState(() => ({ iso: new Date().toISOString(), t: performance.now() }))
  const [replay, setReplay] = useState<PlayItem[] | null>(null)
  const [prerecorded, setPrerecorded] = useState(false)
  const observer = useObserverOpener()
  const broadcaster = useLazyBroadcaster()
  const camera = setup.sensorMode === 'camera-voz'
  const meta = { title: textTitle(text.id, lang), role: 'medido' as const, index: 0, count: 1 }

  useEffect(() => setReplay(null), [phase])

  useEffect(() => {
    if (phase.k === 'intro' && camera) void playCue('reading.silent.intro', lang)
    return () => stopCue()
  }, [phase.k, camera, lang])

  useReadingShortcuts({ onObserver: observer.open, onPrerecorded: () => setPrerecorded(true) })

  if (!camera) {
    return (
      <Screen title={s.silentTitle} lead={s.noCameraSilent} actions={<Button onClick={() => onSkip('operator')}>{s.continue}</Button>} />
    )
  }

  const onFinish = (f: LiveFinish) => {
    rememberTrace(f.trace)
    const r = textResult(f)
    const result: SilentReadingResult = {
      provenance: f.trace.gazeProvenance === 'real' ? 'real' : 'simulado',
      startedAt: startedAt.iso,
      durationMs: Math.round(performance.now() - startedAt.t),
      text: r,
      assignableLinePct: assignableLinePct(f.session, r.lineCount),
    }
    setPhase({ k: 'done', result, item: { trace: f.trace, ...meta } })
  }

  let body
  switch (phase.k) {
    case 'intro':
      body = (
        <Screen
          title={s.silentTitle}
          lead={s.silentLead}
          actions={
            <>
              <Button
                autoFocus
                onClick={() => {
                  stopCue()
                  setStartedAt({ iso: new Date().toISOString(), t: performance.now() })
                  setPhase({ k: 'reading' })
                }}
              >
                {s.start}
              </Button>
              <Button variant="ghost" onClick={() => onSkip('operator')}>{s.skipModule}</Button>
            </>
          }
        >
          <PresentationControl onOpen={observer.open} blocked={observer.blocked} />
        </Screen>
      )
      break
    case 'reading':
      body = (
        <LiveReading
          text={text}
          kind="silent"
          camera
          voice={null}
          broadcaster={broadcaster}
          meta={meta}
          onFinish={onFinish}
          onUnmeasurable={(reason) => setPhase({ k: 'unmeasurable', reason })}
        />
      )
      break
    case 'done':
      body = (
        <Transition
          message={s.lastDone}
          actions={
            <>
              <Button onClick={() => onDone(phase.result)}>{s.continue}</Button>
              <Button variant="secondary" onClick={() => setReplay([phase.item])}>{s.replay}</Button>
            </>
          }
        />
      )
      break
    case 'unmeasurable':
      body = (
        <Screen
          title={s.unmeasurableTitle}
          lead={phase.reason}
          actions={
            <>
              <Button onClick={() => setPhase({ k: 'reading' })}>{s.retryText}</Button>
              <Button variant="secondary" onClick={() => onSkip('quality')}>{s.skipModule}</Button>
            </>
          }
        />
      )
      break
  }

  return (
    <div className="rd-module" data-phase={phase.k}>
      {body}
      {replay && <InstantReplay items={replay} onClose={() => setReplay(null)} />}
      {prerecorded && <PrerecordedOverlay onClose={() => setPrerecorded(false)} />}
    </div>
  )
}
