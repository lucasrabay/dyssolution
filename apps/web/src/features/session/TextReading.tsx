// One text read once. The text is laid out in the fixed reading layout, a dot
// marks its first word, then the text appears and the clock starts. Gaze is
// kept in memory with a live line estimate (return sweeps counted as they
// happen), and when the reader presses the space bar the whole recording is
// analysed against the real layout. What comes out is the contract's
// ReadingRecord: the clock, and for gaze and for voice either the measures or
// the reasons there are none.
//
// The gaze comes from the estimator the calibration kept (engine.ts). When
// none is running and calibrated, the reading still happens and is timed, and
// its gaze says 'check-failed': nothing is made up in its place. With `?sim=1`
// the estimator is the gaze package's simulated one, which this component
// feeds a planned reader over the real text; the caller is told so
// (`provenance: 'simulado'`), since the record cannot say it.
//
// Raw samples stay in this component's memory and are dropped at the end.

import { DEFAULT_PIPELINE, typicalLineWidthPx, type GazeSample, type Point, type TextLayout } from '@dyssolution/gaze'
import { OnlineSweepCounter, setTruthTarget } from '@dyssolution/gaze/browser'
import { mulberry32, planReadingScanpath, plannedPositionAt } from '@dyssolution/gaze/testing'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../ui/components.tsx'
import { activeEstimator, currentCalibration, currentCheck, gazeReady, noteReading, sessionGeometry, simForced } from './engine.ts'
import { measureLayout, READING_FONT_PX, whenFontsReady } from './layout.ts'
import { readingRecord } from './record.ts'
import { useSessionStrings } from './strings.ts'
import type { TextReadingProps } from './types.ts'
import './session.css'

/**
 * A dot marks the first word for this long before the text appears, so the
 * eyes start on line 1: counting line changes relies on it (the prototype's
 * READING.startMarkerMs).
 */
const START_MARKER_MS = 1200
/** The simulated eye lands 110 ms after the dot appears, so it can be shorter. */
const SIM_START_MARKER_MS = 300
/** The record is handed over when the space bar is released; if that never comes, after this long. */
const KEY_UP_WAIT_MS = 600
/** The simulated reader of `?sim=1`: slow enough to be followed at a headless browser's frame rate. */
const SIM_READER = { fixationMs: [300, 420] as [number, number], saccadeMs: 30, returnSweepMs: 50, regressionProb: 0.08 }

type Phase = 'preparing' | 'marker' | 'reading'

/** What one reading keeps in memory until it ends. */
interface Run {
  layout: TextLayout
  /** performance.now() at which the text appeared. */
  startT: number
  /** Gaze relative to the text block's top-left, like `layout`. */
  samples: GazeSample[]
  /** Whether an estimator that passed the dot check was recording. */
  recorded: boolean
}

function onlineCounter(layout: TextLayout): OnlineSweepCounter {
  const s = DEFAULT_PIPELINE.sweep
  return new OnlineSweepCounter({
    minDropPx: s.minDropFraction * (typicalLineWidthPx(layout.lines) ?? 0),
    windowMs: s.windowMs,
    minIntervalMs: s.minIntervalMs,
    startGraceMs: s.startGraceMs,
    lineCount: layout.lines.length,
    oneEuro: DEFAULT_PIPELINE.oneEuro,
  })
}

export function TextReading({ text, mode, voice = null, fontPx = READING_FONT_PX, onLayout, onLiveGaze, onDone }: TextReadingProps) {
  const s = useSessionStrings()
  const blockRef = useRef<HTMLDivElement>(null)
  const runRef = useRef<Run | null>(null)
  const endedRef = useRef(false)
  /** Hands the finished record over; set between the key going down and coming up. */
  const handOver = useRef<(() => void) | null>(null)
  const handOverTimer = useRef(0)
  const [phase, setPhase] = useState<Phase>('preparing')
  const [marker, setMarker] = useState<Point | null>(null)
  const [readerDone, setReaderDone] = useState(false)
  // Props in a ref, so a parent re-rendering does not restart the reading.
  const props = useRef({ text, mode, voice, onLayout, onLiveGaze, onDone })
  props.current = { text, mode, voice, onLayout, onLiveGaze, onDone }

  // One mount, or one text, is one reading: fonts, layout, the dot, then the text.
  useEffect(() => {
    const block = blockRef.current
    if (!block) return
    let cancelled = false
    let markerTimer = 0
    let stopRecording: (() => void) | null = null
    runRef.current = null
    endedRef.current = false
    handOver.current = null
    setPhase('preparing')
    setMarker(null)
    setReaderDone(false)

    /** The text appears: the clock starts, and the recording with it. */
    const begin = (layout: TextLayout): (() => void) => {
      const startT = performance.now()
      const estimator = gazeReady() ? activeEstimator() : null
      const run: Run = { layout, startT, samples: [], recorded: estimator !== null }
      runRef.current = run
      props.current.onLayout?.(layout, { width: block.offsetWidth, height: block.offsetHeight })
      if (!estimator) return () => undefined

      // Estimates come in viewport px; the layout is relative to the block.
      let origin = block.getBoundingClientRect()
      const onMove = () => {
        origin = block.getBoundingClientRect()
      }
      addEventListener('resize', onMove)
      addEventListener('scroll', onMove, true)
      const counter = onlineCounter(layout)

      // `?sim=1`: the simulated estimator follows a planned reader over the real text.
      let simFrame = 0
      if (simForced()) {
        const plan = planReadingScanpath(layout, mulberry32(7), SIM_READER)
        const last = plan.fixations[plan.fixations.length - 1]
        const drive = () => {
          const t = performance.now() - startT
          const p = plannedPositionAt(plan.fixations, t)
          if (p) setTruthTarget({ x: origin.left + p.x, y: origin.top + p.y })
          if (last && t > last.tEnd + 300) return setReaderDone(true)
          simFrame = requestAnimationFrame(drive)
        }
        simFrame = requestAnimationFrame(drive)
      }

      const off = estimator.onSample((g) => {
        if (endedRef.current) return
        const valid = g.x !== null && g.y !== null
        const x = valid ? (g.x as number) - origin.left : null
        const y = valid ? (g.y as number) - origin.top : null
        run.samples.push({ t: g.t, x, y, confidence: g.confidence })
        const line = x !== null ? counter.push(g.t, x) : counter.line()
        props.current.onLiveGaze?.({ t: g.t - startT, x, y, line })
      })
      return () => {
        off()
        cancelAnimationFrame(simFrame)
        removeEventListener('resize', onMove)
        removeEventListener('scroll', onMove, true)
      }
    }

    void whenFontsReady(block).then(() => {
      if (cancelled) return
      const layout = measureLayout(block)
      const first = layout.words[0]
      const origin = block.getBoundingClientRect()
      const at = first ? { x: origin.left + (first.left + first.right) / 2, y: origin.top + (first.top + first.bottom) / 2 } : null
      setMarker(at)
      setPhase('marker')
      if (simForced()) setTruthTarget(at)
      markerTimer = window.setTimeout(
        () => {
          if (cancelled) return
          stopRecording = begin(layout)
          setMarker(null)
          setPhase('reading')
        },
        at ? (simForced() ? SIM_START_MARKER_MS : START_MARKER_MS) : 0,
      )
    })

    return () => {
      cancelled = true
      window.clearTimeout(markerTimer)
      window.clearTimeout(handOverTimer.current)
      stopRecording?.()
      setTruthTarget(null)
    }
  }, [text, fontPx])

  /** The reader is done: stop the clock now, build the record, hand it over now or when told. */
  const end = (wait: boolean) => {
    const run = runRef.current
    if (!run || endedRef.current) return
    endedRef.current = true
    const endT = performance.now()
    const cal = currentCalibration()
    const p = props.current
    const reading = readingRecord({
      text: p.text,
      mode: p.mode,
      startT: run.startT,
      endT,
      gaze: run.recorded
        ? {
            samples: run.samples,
            layout: run.layout,
            geometry: cal?.geometry ?? sessionGeometry(),
            accuracyDeg: cal?.accuracyDeg ?? null,
            checkPassed: currentCheck().passed,
          }
        : null,
      voice: p.voice,
    })
    run.samples = []
    noteReading(reading)
    const deliver = () => {
      if (!handOver.current) return
      handOver.current = null
      window.clearTimeout(handOverTimer.current)
      props.current.onDone(reading, { provenance: simForced() ? 'simulado' : 'real' })
    }
    handOver.current = deliver
    if (wait) handOverTimer.current = window.setTimeout(deliver, KEY_UP_WAIT_MS)
    else deliver()
  }
  const endRef = useRef(end)
  endRef.current = end

  // The space bar ends the reading. The time is taken when the key goes down;
  // the record is handed over when it comes up, so that the release does not
  // land on a button of the screen that follows.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return
      e.preventDefault()
      if (!e.repeat) endRef.current(true)
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') handOver.current?.()
    }
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
    }
  }, [])

  return (
    <div className="reading-stage" data-phase={phase} data-recording={phase === 'reading'} data-reader-done={readerDone}>
      {/* Laid out from the start so it can be measured; shown when the dot goes. The markup is mirrored by measureTextInPlace. */}
      <div ref={blockRef} className="reading-text" style={{ fontSize: fontPx, visibility: phase === 'reading' ? 'visible' : 'hidden' }}>
        {text.lines.map((line, i) => (
          <p key={i} className="reading-line" data-line={i}>
            {line.split(' ').map((w, j) => (
              <span key={j} className="reading-word" data-word>{w} </span>
            ))}
          </p>
        ))}
      </div>
      {/* Everything below is out of the flow, so the text sits where the dot check measured it. */}
      {marker && <span className="sess-dot sess-read-marker" data-testid="start-marker" style={{ left: marker.x, top: marker.y }} aria-hidden="true" />}
      {phase === 'reading' && <p className="sess-read-hint">{s.readHint}</p>}
      <Button onClick={() => end(false)} className="reading-done" disabled={phase !== 'reading'}>{s.readDone}</Button>
    </div>
  )
}
