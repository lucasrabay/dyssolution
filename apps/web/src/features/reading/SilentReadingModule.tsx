// Leitura silenciosa: one text read with the eyes only, in the gaze session.
// The text can span several screens of 3 to 5 lines (../texts/texts.ts),
// read one after the other and scored as one text (./result.ts), followed by
// its question. Line-level measures only; assignableLinePct is the share of
// lines the gaze put a time on, counted over the screens (./result.ts).

import { useEffect, useMemo, useRef, useState } from 'react'
import { fill, useLang } from '../../i18n/index.tsx'
import { playCue, stopCue } from '../../lib/audio/cues.ts'
import { Button, Screen, OperatorTools } from '../../ui/components.tsx'
import type { ReadingTextResult, SilentReadingResult } from '../assessment/types.ts'
import { usesCamera } from '../assessment/sensors.ts'
import type { ModuleProps } from '../modules/types.ts'
import { pickTexts, sessionTexts, shortSessionAsked, textTitle } from '../texts/index.ts'
import { LiveReading, type LiveFinish } from './LiveReading.tsx'
import { InstantReplay, PrerecordedOverlay } from './Playback.tsx'
import type { PlayItem } from './player.ts'
import { assignableLinePct, lineShare, mergeScreenResults, textResult } from './result.ts'
import { ComprehensionCheck, PresentationControl, Transition, useLazyBroadcaster, useObserverOpener, useReadingShortcuts } from './shared.tsx'
import { useReadingStrings } from './strings.ts'
import { rememberTrace } from './traceStore.ts'
import './reading.css'

type Phase =
  | { k: 'intro' }
  | { k: 'reading'; screen: number }
  | { k: 'question'; result: SilentReadingResult }
  | { k: 'done'; result: SilentReadingResult }
  | { k: 'unmeasurable'; screen: number; reason: string }

export function SilentReadingModule({ setup, onDone, onSkip }: ModuleProps<SilentReadingResult>) {
  const s = useReadingStrings()
  const { lang } = useLang()
  // With `?short=1` the text is cut to its first screens and has no question (../texts/short.ts).
  const text = useMemo(() => sessionTexts(pickTexts(setup), shortSessionAsked(window.location.search)).silent, [setup])
  const [phase, setPhase] = useState<Phase>({ k: 'intro' })
  const [startedAt, setStartedAt] = useState(() => ({ iso: new Date().toISOString(), t: performance.now() }))
  const [replay, setReplay] = useState<PlayItem[] | null>(null)
  const [prerecorded, setPrerecorded] = useState(false)
  const observer = useObserverOpener()
  const broadcaster = useLazyBroadcaster()
  const camera = usesCamera(setup.sensorMode)
  const parts = useRef<ReadingTextResult[]>([])
  const items = useRef<PlayItem[]>([])
  const allReal = useRef(true)

  const count = text.screens.length
  const meta = (screen: number) => {
    const title = textTitle(text.id, lang)
    return { title: count > 1 ? fill(s.screenOf, { title, n: screen + 1, m: count }) : title, role: 'medido' as const, index: 0, count: 1 }
  }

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

  const onFinish = (screen: number) => (f: LiveFinish) => {
    rememberTrace(f.trace)
    parts.current[screen] = textResult(f)
    items.current[screen] = { trace: f.trace, ...meta(screen) }
    if (f.trace.gazeProvenance !== 'real') allReal.current = false
    if (screen + 1 < count) {
      setPhase({ k: 'reading', screen: screen + 1 })
      return
    }
    const screens = parts.current.slice(0, count)
    const r = mergeScreenResults(text.id, screens)
    const result: SilentReadingResult = {
      provenance: allReal.current ? 'real' : 'simulado',
      startedAt: startedAt.iso,
      durationMs: Math.round(performance.now() - startedAt.t),
      text: r,
      // Counted over the screens: one screen off by a line change voids the joined text's gaze, not the other screens' lines.
      assignableLinePct: assignableLinePct(screens),
      lineShare: lineShare(screens),
    }
    setPhase({ k: text.question ? 'question' : 'done', result })
  }

  let body
  switch (phase.k) {
    case 'intro':
      body = (
        <>
        <Screen
          title={s.silentTitle}
          lead={s.silentLead}
          actions={
            <>
              <Button
                autoFocus
                onClick={() => {
                  stopCue()
                  parts.current = []
                  items.current = []
                  allReal.current = true
                  setStartedAt({ iso: new Date().toISOString(), t: performance.now() })
                  setPhase({ k: 'reading', screen: 0 })
                }}
              >
                {s.start}
              </Button>
            </>
          }
        />
        <OperatorTools>
          <PresentationControl onOpen={observer.open} blocked={observer.blocked} />
          <Button variant="ghost" onClick={() => onSkip('operator')}>{s.skipModule}</Button>
        </OperatorTools>
        </>
      )
      break
    case 'reading':
      body = (
        <LiveReading
          key={phase.screen}
          text={text.screens[phase.screen]}
          kind="silent"
          camera
          voice={null}
          broadcaster={broadcaster}
          meta={meta(phase.screen)}
          continuation={phase.screen > 0}
          onFinish={onFinish(phase.screen)}
          onUnmeasurable={(reason) => setPhase({ k: 'unmeasurable', screen: phase.screen, reason })}
        />
      )
      break
    case 'question': {
      const result = phase.result
      body = text.question && (
        <ComprehensionCheck
          question={text.question}
          onAnswer={(correct) => setPhase({ k: 'done', result: { ...result, text: { ...result.text, comprehensionCorrect: correct } } })}
        />
      )
      break
    }
    case 'done':
      body = (
        <Transition
          message={s.lastDone}
          actions={<Button onClick={() => onDone(phase.result)}>{s.continue}</Button>}
          tools={<Button variant="secondary" onClick={() => setReplay(items.current.filter(Boolean))}>{s.replay}</Button>}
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
              <Button onClick={() => setPhase({ k: 'reading', screen: phase.screen })}>{s.retryText}</Button>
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
