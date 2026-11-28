// Leitura em voz alta: intro, a warm-up text, then three measured texts. A
// measured text can span several screens of 3 to 5 lines (../texts/texts.ts);
// its screens follow each other with no transition and are scored as one text
// (./result.ts, mergeScreenResults). After each measured text comes its
// question. With the camera, each screen runs in the gaze session and an
// optional short recalibration is offered between texts; without it, the
// voice-only stage with the identical layout. Voice is on-device voice
// activity only.
//
// Result per text: reading time, WCPM, eye-voice span, time per line (see
// ./result.ts); errors stay null (no word recognition is bundled; see
// ./timeline.ts). The result feature takes the median of the three.
//
// With `?short=1` (../texts/short.ts) there is one measured text, cut to its
// first screens and with no question if it was cut: a session for trying the
// app out, not for a result.

import type { ReadingText } from '@dyssolution/gaze'
import { useEffect, useMemo, useRef, useState } from 'react'
import { fill, useLang } from '../../i18n/index.tsx'
import { playCue, stopCue } from '../../lib/audio/cues.ts'
import { startVad } from '../../lib/audio/vad.ts'
import { Button, Screen, OperatorTools } from '../../ui/components.tsx'
import type { OralReadingResult, Provenance, ReadingTextResult } from '../assessment/types.ts'
import { usesCamera } from '../assessment/sensors.ts'
import type { ModuleProps } from '../modules/types.ts'
import { CalibrationFlow } from '../session/index.ts'
import { pickTexts, sessionTexts, shortSessionAsked, textTitle } from '../texts/index.ts'
import { LiveReading, type LiveFinish, type LiveVoice } from './LiveReading.tsx'
import { InstantReplay, PrerecordedOverlay } from './Playback.tsx'
import type { PlayItem } from './player.ts'
import { lineShare, mergeScreenResults, textResult } from './result.ts'
import { ComprehensionCheck, PresentationControl, Transition, useLazyBroadcaster, useObserverOpener, useReadingShortcuts } from './shared.tsx'
import { useReadingStrings } from './strings.ts'
import { PRIOR_SYLLABLES_PER_SECOND, buildWordMap, measuredRate, type ReadingTrace } from './timeline.ts'
import { rememberTrace } from './traceStore.ts'
import './reading.css'

/** One screen to read: `text` 0 is the warm-up, 1 onwards the measured texts. */
interface ScreenItem {
  screen: ReadingText
  text: number
  index: number
  count: number
}

type Phase =
  | { k: 'intro' }
  | { k: 'mic-asking' }
  | { k: 'mic-denied' }
  | { k: 'reading'; item: number }
  | { k: 'question'; text: number }
  | { k: 'between'; text: number }
  | { k: 'recalibrate'; item: number }
  | { k: 'unmeasurable'; item: number; reason: string }

export function OralReadingModule({ setup, onDone, onSkip }: ModuleProps<OralReadingResult>) {
  const s = useReadingStrings()
  const { lang } = useLang()
  const set = useMemo(() => sessionTexts(pickTexts(setup), shortSessionAsked(window.location.search)), [setup])
  /** The warm-up and the measured texts: three, or one in the short session. */
  const TEXTS = set.oral.length + 1
  const items = useMemo<ScreenItem[]>(
    () => [
      { screen: set.warmup, text: 0, index: 0, count: 1 },
      ...set.oral.flatMap((m, ti) => m.screens.map((screen, index) => ({ screen, text: ti + 1, index, count: m.screens.length }))),
    ],
    [set],
  )
  const firstItemOf = (text: number) => items.findIndex((it) => it.text === text)
  const [phase, setPhase] = useState<Phase>({ k: 'intro' })
  const [camera, setCamera] = useState(usesCamera(setup.sensorMode))
  const [replay, setReplay] = useState<PlayItem[] | null>(null)
  const [prerecorded, setPrerecorded] = useState(false)
  const observer = useObserverOpener()

  const voiceRef = useRef<LiveVoice | null>(null)
  const startedAt = useRef(new Date().toISOString())
  const t0 = useRef(performance.now())
  const results = useRef<ReadingTextResult[]>([])
  /** Results of the screens read so far, by item. */
  const screenResults = useRef<ReadingTextResult[]>([])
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
    if (phase.k === 'between' && phase.text < TEXTS - 1) void playCue('reading.oral.next', lang)
  }, [phase, lang, TEXTS])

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
    // The measured texts' screens, read or not (a screen never reached counts as no session).
    const screens = items.flatMap((it, i) => (it.text > 0 && screenResults.current[i] ? [screenResults.current[i]] : []))
    onDone({
      provenance,
      startedAt: startedAt.current,
      durationMs: Math.round(performance.now() - t0.current),
      texts: results.current,
      lineShare: lineShare(screens),
    })
  }

  const onFinish = (item: number) => (f: LiveFinish) => {
    const v = voiceRef.current
    if (v && f.trace.voice) {
      // The reader's own rate drives the live voice position of the next screen.
      const rate = measuredRate(buildWordMap(f.trace.lines), f.trace.voice)
      if (rate !== null) v.rate = Math.min(8, Math.max(1.5, rate))
    }
    rememberTrace(f.trace)
    traces.current[item] = f.trace
    const it = items[item]
    if (it.text === 0) {
      setPhase({ k: 'between', text: 0 })
      return
    }
    screenResults.current[item] = textResult(f)
    if (f.trace.gaze && f.trace.gazeProvenance !== 'real') gazeReal.current = false
    if (it.index + 1 < it.count) {
      setPhase({ k: 'reading', item: item + 1 })
      return
    }
    const first = firstItemOf(it.text)
    const measured = set.oral[it.text - 1]
    results.current[it.text - 1] = mergeScreenResults(measured.id, screenResults.current.slice(first, first + it.count))
    // A text cut short has no question: its answer may be in a screen left out.
    setPhase(measured.question ? { k: 'question', text: it.text } : { k: 'between', text: it.text })
  }

  const answer = (text: number) => (correct: boolean) => {
    const r = results.current[text - 1]
    if (r) results.current[text - 1] = { ...r, comprehensionCorrect: correct }
    setPhase({ k: 'between', text })
  }

  const meta = (item: number) => {
    const it = items[item]
    const title = textTitle(it.screen.id, lang)
    return {
      title: it.count > 1 ? fill(s.screenOf, { title, n: it.index + 1, m: it.count }) : title,
      role: it.text === 0 ? ('aquecimento' as const) : ('medido' as const),
      index: Math.max(0, it.text - 1),
      count: TEXTS - 1,
    }
  }

  /** Every screen of a text, for the replay. */
  const replayOf = (text: number): PlayItem[] =>
    items.flatMap((it, i) => (it.text === text && traces.current[i] ? [{ trace: traces.current[i], ...meta(i) }] : []))

  const next = (text: number) => {
    if (text >= TEXTS - 1) finishModule()
    else setPhase({ k: 'reading', item: firstItemOf(text + 1) })
  }

  let body
  switch (phase.k) {
    case 'intro':
    case 'mic-asking':
      body = (
        <>
        <Screen
          title={s.oralTitle}
          lead={s.oralLead}
          actions={
            <>
              <Button onClick={() => void begin()} disabled={phase.k === 'mic-asking'} autoFocus>
                {s.startWarmup}
              </Button>
            </>
          }
        >
          {phase.k === 'mic-asking' && <p className="rd-note" role="status">{s.micAsking}</p>}
        </Screen>
        <OperatorTools>
          <PresentationControl onOpen={observer.open} blocked={observer.blocked} />
          <Button variant="ghost" onClick={() => onSkip('operator')}>{s.skipModule}</Button>
        </OperatorTools>
        </>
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
          text={items[phase.item].screen}
          kind="oral"
          camera={camera}
          voice={voiceRef.current}
          broadcaster={broadcaster}
          meta={meta(phase.item)}
          continuation={items[phase.item].index > 0}
          onFinish={onFinish(phase.item)}
          onUnmeasurable={(reason) => setPhase({ k: 'unmeasurable', item: phase.item, reason })}
        />
      )
      break
    case 'question': {
      const question = set.oral[phase.text - 1].question
      body = question && <ComprehensionCheck key={phase.text} question={question} onAnswer={answer(phase.text)} />
      break
    }
    case 'between': {
      const text = phase.text
      const last = text >= TEXTS - 1
      const replayItems = replayOf(text)
      body = (
        <Transition
          message={text === 0 ? (set.short ? s.warmupDoneShort : s.warmupDone) : last ? s.lastDone : s.betweenDone}
          actions={<Button onClick={() => next(text)}>{s.continue}</Button>}
          tools={
            replayItems.length === 0 && !(camera && !last) ? undefined : (
            <>
              {replayItems.length > 0 && (
                <Button variant="secondary" onClick={() => setReplay(replayItems)}>
                  {s.replay}
                </Button>
              )}
              {camera && !last && (
                <Button variant="ghost" onClick={() => setPhase({ k: 'recalibrate', item: firstItemOf(text + 1) })}>
                  {s.recalibrate}
                </Button>
              )}
            </>
            )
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
