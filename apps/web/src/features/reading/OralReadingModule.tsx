// Leitura em voz alta: intro, a warm-up text, then three measured texts. With
// the camera, each text runs in the gaze session and an optional short
// recalibration is offered between texts; without it, the voice-only stage
// with the identical layout. Voice is on-device voice activity only.
//
// Result per text: reading time, WCPM, eye-voice span, time per line (see
// ./result.ts); errors stay null (no word recognition is bundled; see
// ./timeline.ts). The result feature takes the median of the three.

import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../../i18n/index.tsx'
import { playCue, stopCue } from '../../lib/audio/cues.ts'
import { startVad } from '../../lib/audio/vad.ts'
import { Button, Screen } from '../../ui/components.tsx'
import type { OralReadingResult, Provenance, ReadingTextResult } from '../assessment/types.ts'
import type { ModuleProps } from '../modules/types.ts'
import { CalibrationFlow } from '../session/index.ts'
import { pickTexts, textTitle } from '../texts/index.ts'
import { LiveReading, type LiveFinish, type LiveVoice } from './LiveReading.tsx'
import { InstantReplay, PrerecordedOverlay } from './Playback.tsx'
import type { PlayItem } from './player.ts'
import { textResult } from './result.ts'
import { PresentationControl, Transition, useLazyBroadcaster, useObserverOpener, useReadingShortcuts } from './shared.tsx'
import { useReadingStrings } from './strings.ts'
import { PRIOR_SYLLABLES_PER_SECOND, buildWordMap, measuredRate, type ReadingTrace } from './timeline.ts'
import { rememberTrace } from './traceStore.ts'
import './reading.css'

type Phase =
  | { k: 'intro' }
  | { k: 'mic-asking' }
  | { k: 'mic-denied' }
  | { k: 'reading'; item: number }
  | { k: 'between'; item: number }
  | { k: 'recalibrate'; item: number }
  | { k: 'unmeasurable'; item: number; reason: string }

/** Item 0 is the warm-up; 1 to 3 are the measured texts. */
const ITEMS = 4

export function OralReadingModule({ setup, onDone, onSkip }: ModuleProps<OralReadingResult>) {
  const s = useReadingStrings()
  const { lang } = useLang()
  const set = useMemo(() => pickTexts(setup), [setup])
  const items = useMemo(() => [set.warmup, ...set.oral], [set])
  const [phase, setPhase] = useState<Phase>({ k: 'intro' })
  const [camera, setCamera] = useState(setup.sensorMode === 'camera-voz')
  const [replay, setReplay] = useState<PlayItem[] | null>(null)
  const [prerecorded, setPrerecorded] = useState(false)
  const observer = useObserverOpener()

  const voiceRef = useRef<LiveVoice | null>(null)
  const startedAt = useRef(new Date().toISOString())
  const t0 = useRef(performance.now())
  const results = useRef<ReadingTextResult[]>([])
  const traces = useRef<ReadingTrace[]>([])
  const gazeReal = useRef(true)
  const broadcaster = useLazyBroadcaster()

  useEffect(
    () => () => {
      voiceRef.current?.vad.stop()
      voiceRef.current = null
      stopCue()
    },
    [],
  )

  // A replay belongs to the transition screen it was opened from.
  useEffect(() => setReplay(null), [phase])

  useEffect(() => {
    if (phase.k === 'intro') void playCue('reading.oral.intro', lang)
    if (phase.k === 'between' && phase.item < ITEMS - 1) void playCue('reading.oral.next', lang)
  }, [phase, lang])

  useReadingShortcuts({ onObserver: observer.open, onPrerecorded: () => setPrerecorded(true) })

  const begin = async () => {
    stopCue()
    setPhase({ k: 'mic-asking' })
    try {
      const vad = await startVad()
      voiceRef.current = { vad, t0: performance.now(), rate: PRIOR_SYLLABLES_PER_SECOND[setup.ageBand], provenance: 'real' }
      t0.current = performance.now()
      startedAt.current = new Date().toISOString()
      setPhase({ k: 'reading', item: 0 })
    } catch {
      setPhase({ k: 'mic-denied' })
    }
  }

  const finishModule = () => {
    const provenance: Provenance = gazeReal.current ? 'real' : 'simulado'
    onDone({ provenance, startedAt: startedAt.current, durationMs: Math.round(performance.now() - t0.current), texts: results.current })
  }

  const onFinish = (item: number) => (f: LiveFinish) => {
    const v = voiceRef.current
    if (v && f.trace.voice) {
      // The reader's own rate drives the live voice position of the next text.
      const rate = measuredRate(buildWordMap(f.trace.lines), f.trace.voice)
      if (rate !== null) v.rate = Math.min(8, Math.max(1.5, rate))
    }
    rememberTrace(f.trace)
    traces.current[item] = f.trace
    if (item > 0) {
      results.current[item - 1] = textResult(f)
      if (f.trace.gaze && f.trace.gazeProvenance !== 'real') gazeReal.current = false
    }
    setPhase({ k: 'between', item })
  }

  const meta = (item: number) => ({
    title: textTitle(items[item].id, lang),
    role: item === 0 ? ('aquecimento' as const) : ('medido' as const),
    index: Math.max(0, item - 1),
    count: ITEMS - 1,
  })

  const next = (item: number) => {
    if (item >= ITEMS - 1) finishModule()
    else setPhase({ k: 'reading', item: item + 1 })
  }

  let body
  switch (phase.k) {
    case 'intro':
    case 'mic-asking':
      body = (
        <Screen
          title={s.oralTitle}
          lead={s.oralLead}
          actions={
            <>
              <Button onClick={() => void begin()} disabled={phase.k === 'mic-asking'} autoFocus>
                {s.startWarmup}
              </Button>
              <Button variant="ghost" onClick={() => onSkip('operator')}>{s.skipModule}</Button>
            </>
          }
        >
          {phase.k === 'mic-asking' && <p className="rd-note" role="status">{s.micAsking}</p>}
          <PresentationControl onOpen={observer.open} blocked={observer.blocked} />
        </Screen>
      )
      break
    case 'mic-denied':
      body = (
        <Screen
          title={s.oralTitle}
          lead={s.micDenied}
          actions={
            <>
              <Button onClick={() => void begin()}>{s.micRetry}</Button>
              <Button variant="secondary" onClick={() => onSkip('permission')}>{s.skipModule}</Button>
            </>
          }
        />
      )
      break
    case 'reading':
      body = (
        <LiveReading
          key={`${phase.item}-${camera}`}
          text={items[phase.item]}
          kind="oral"
          camera={camera}
          voice={voiceRef.current}
          broadcaster={broadcaster}
          meta={meta(phase.item)}
          onFinish={onFinish(phase.item)}
          onUnmeasurable={(reason) => setPhase({ k: 'unmeasurable', item: phase.item, reason })}
        />
      )
      break
    case 'between': {
      const item = phase.item
      const last = item >= ITEMS - 1
      const trace = traces.current[item]
      body = (
        <Transition
          message={item === 0 ? s.warmupDone : last ? s.lastDone : s.betweenDone}
          actions={
            <>
              <Button onClick={() => next(item)}>{s.continue}</Button>
              {trace && (
                <Button variant="secondary" onClick={() => setReplay([{ trace, ...meta(item) }])}>
                  {s.replay}
                </Button>
              )}
              {camera && !last && (
                <Button variant="ghost" onClick={() => setPhase({ k: 'recalibrate', item: item + 1 })}>
                  {s.recalibrate}
                </Button>
              )}
            </>
          }
        />
      )
      break
    }
    case 'recalibrate':
      body = (
        <CalibrationFlow
          onDone={() => setPhase({ k: 'reading', item: phase.item })}
          onFallback={() => {
            setCamera(false)
            setPhase({ k: 'reading', item: phase.item })
          }}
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
              <Button onClick={() => setPhase({ k: 'reading', item: phase.item })}>{s.retryText}</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setCamera(false)
                  setPhase({ k: 'reading', item: phase.item })
                }}
              >
                {s.voiceOnly}
              </Button>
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
      {prerecorded && <PrerecordedOverlay onClose={() => setPrerecorded(false)} onUse={(r) => onDone(r)} />}
    </div>
  )
}
