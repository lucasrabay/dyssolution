// The reading itself: the text in the fixed reading layout, gaze streamed in
// memory with a live line estimate (return sweeps counted as they happen), and
// at the end the full analysis on the real layout -> a TextGazeRecord with
// measures and quality, plus the time per line.
//
// The gaze comes from the estimator the calibration kept (engine.ts). With
// `?sim=1` that is the gaze package's simulated estimator, which this
// component feeds a planned reading scanpath as the "true" eye position, so
// the whole pipeline runs; the result is labelled 'simulado'. When no
// estimator is running and calibrated (voice-only, calibration skipped), a
// planned scanpath is played and analysed directly, also 'simulado'.
// Raw samples stay in this component's memory and are dropped at the end.

import { analyzeRecording, CONTRACT_VERSION, DEFAULT_PIPELINE, typicalLineWidthPx, type GazeSample, type ScreenGeometry, type TextLayout } from '@dyssolution/gaze'
import type { TextGazeRecord, TextGazeQuality } from '../assessment/types.ts'
import { GazeWatchdog, lineTimesMs, OnlineSweepCounter, setTruthTarget, type WatchdogReason } from '@dyssolution/gaze/browser'
import { mulberry32, planReadingScanpath, plannedPositionAt, sampleScanpath, type PlannedFixation } from '@dyssolution/gaze/testing'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { activeEstimator, contractEstimator, currentCalibration, gazeReady, sessionGeometry, simForced, simReader } from './engine.ts'
import { measureLayout } from './layout.ts'
import { useSessionStrings } from './strings.ts'
import { ReadingDone } from './ReadingDone.tsx'
import type { LiveGaze, ReadingSessionProps } from './types.ts'
import './session.css'

const SIM_GEOMETRY_HZ = 30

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

/** Runs the pipeline on a recording and builds the record (pure apart from the clock). */
function buildRecord(
  textId: string,
  samples: readonly GazeSample[],
  layout: TextLayout,
  geometry: ScreenGeometry,
  startT: number,
  endT: number,
  quality: Pick<TextGazeQuality, 'estimator' | 'accuracyDeg' | 'correctLinePct'>,
): { record: TextGazeRecord; lineTimesMs: (number | null)[] } {
  const analysis = analyzeRecording(samples, layout.lines, geometry, DEFAULT_PIPELINE)
  const readingMs = endT - startT
  const record: TextGazeRecord = {
    contractVersion: CONTRACT_VERSION,
    textId,
    startedAt: new Date(Date.now() - (performance.now() - startT)).toISOString(),
    readingMs,
    quality: {
      ...quality,
      samplesPerSecond: analysis.sampling.hz ?? 0,
      validSamplePct: analysis.sampling.validPct ?? 0,
      lineChangesDetected: analysis.sweeps.length,
      lineChangesExpected: analysis.lineChangesExpected,
    },
    measures: analysis.metrics,
  }
  return { record, lineTimesMs: lineTimesMs(layout.lines.length, analysis.sweeps, analysis.fixations, startT, endT) }
}

export function ReadingSession({ text, fontPx = 32, onLayout, onLiveGaze, onDone, onUnmeasurable }: ReadingSessionProps) {
  const s = useSessionStrings()
  const blockRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<TextLayout | null>(null)
  const startRef = useRef(performance.now())
  const samplesRef = useRef<GazeSample[]>([])
  const doneRef = useRef(false)
  const realRef = useRef(false)
  const simPlanRef = useRef<PlannedFixation[] | null>(null)
  // Callbacks in refs, so a parent re-rendering does not restart the stream.
  const cb = useRef({ onLiveGaze, onDone, onUnmeasurable, reasons: { 'no-face': s.unmeasNoFace, 'low-rate': s.unmeasLowRate } as Record<WatchdogReason, string> })
  cb.current = { onLiveGaze, onDone, onUnmeasurable, reasons: { 'no-face': s.unmeasNoFace, 'low-rate': s.unmeasLowRate } }

  useLayoutEffect(() => {
    if (!blockRef.current) return
    const layout = measureLayout(blockRef.current)
    layoutRef.current = layout
    onLayout?.(layout, { width: blockRef.current.offsetWidth, height: blockRef.current.offsetHeight })
    startRef.current = performance.now()
    samplesRef.current = []
    doneRef.current = false
  }, [text, fontPx, onLayout])

  // Real gaze: estimates in viewport px -> text-block px, kept in memory.
  useEffect(() => {
    const layout = layoutRef.current
    const block = blockRef.current
    const estimator = gazeReady() ? activeEstimator() : null
    realRef.current = estimator !== null
    if (!layout || !block || !estimator) return
    let origin = block.getBoundingClientRect()
    const onResize = () => {
      origin = block.getBoundingClientRect()
    }
    addEventListener('resize', onResize)
    addEventListener('scroll', onResize, true)
    const counter = onlineCounter(layout)
    const watchdog = new GazeWatchdog()
    let stopped = false
    const fail = (reason: WatchdogReason) => {
      if (stopped || doneRef.current || !cb.current.onUnmeasurable) return
      stopped = true
      off()
      cb.current.onUnmeasurable(cb.current.reasons[reason])
    }
    // `?sim=1`: the simulated estimator follows a planned reader over the real text.
    let simRaf = 0
    if (simForced()) {
      const plan = planReadingScanpath(layout, mulberry32(7), simReader())
      // For test drivers: when the simulated reader reaches the end of the screen.
      stageRef.current?.setAttribute('data-sim-end', String(startRef.current + (plan.fixations.at(-1)?.tEnd ?? 0)))
      const drive = () => {
        const p = plannedPositionAt(plan.fixations, performance.now() - startRef.current)
        if (p) setTruthTarget({ x: origin.left + p.x, y: origin.top + p.y })
        simRaf = requestAnimationFrame(drive)
      }
      simRaf = requestAnimationFrame(drive)
    }
    const off = estimator.onSample((g) => {
      if (stopped || doneRef.current) return
      const valid = g.x !== null && g.y !== null
      const x = valid ? (g.x as number) - origin.left : null
      const y = valid ? (g.y as number) - origin.top : null
      samplesRef.current.push({ t: g.t, x, y, confidence: g.confidence })
      watchdog.push(g.t, valid)
      const line = x !== null ? counter.push(g.t, x) : counter.line()
      cb.current.onLiveGaze?.({ t: g.t - startRef.current, x, y, line })
      const reason = watchdog.check(g.t)
      if (reason) fail(reason)
    })
    // Samples can stop altogether (camera gone): check on a timer too.
    const timer = setInterval(() => {
      const reason = watchdog.check(performance.now())
      if (reason) fail(reason)
    }, 500)
    return () => {
      stopped = true
      off()
      clearInterval(timer)
      cancelAnimationFrame(simRaf)
      setTruthTarget(null)
      removeEventListener('resize', onResize)
      removeEventListener('scroll', onResize, true)
    }
  }, [text, fontPx])

  // Simulated gaze: a planned scanpath played in real time, labelled 'simulado'.
  useEffect(() => {
    const layout = layoutRef.current
    if (!layout || realRef.current) return
    const plan = planReadingScanpath(layout, mulberry32(7), simReader())
    simPlanRef.current = plan.fixations
    stageRef.current?.setAttribute('data-sim-end', String(startRef.current + (plan.fixations.at(-1)?.tEnd ?? 0)))
    let raf = 0
    const tick = () => {
      const t = performance.now() - startRef.current
      const p = plannedPositionAt(plan.fixations, t)
      const fix = plan.fixations.find((f) => t >= f.tStart && t < f.tEnd)
      cb.current.onLiveGaze?.({ t, x: p ? p.x : null, y: p ? p.y : null, line: fix ? fix.line : null } satisfies LiveGaze)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, fontPx])

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    const layout = layoutRef.current ?? { lines: [], words: [] }
    const endT = performance.now()
    const startT = startRef.current
    if (realRef.current) {
      const cal = currentCalibration()
      const { record, lineTimesMs: times } = buildRecord(text.id, samplesRef.current, layout, cal?.geometry ?? sessionGeometry(), startT, endT, {
        estimator: contractEstimator(activeEstimator()?.id ?? 'mediapipe'),
        accuracyDeg: cal?.accuracyDeg ?? null,
        correctLinePct: cal?.correctLinePct ?? null,
      })
      samplesRef.current = []
      cb.current.onDone(record, { provenance: simForced() ? 'simulado' : 'real', lineTimesMs: times })
      return
    }
    // Simulated: sample the planned scanpath like a 30 Hz tracker up to now, and analyse it.
    const plan = (simPlanRef.current ?? []).filter((f) => f.tStart < endT - startT)
    const samples = sampleScanpath(plan, mulberry32(11), { hz: SIM_GEOMETRY_HZ, noisePx: 10, timeJitterMs: 2 }).map((g) => ({ ...g, t: g.t + startT }))
    const { record, lineTimesMs: times } = buildRecord(text.id, samples, layout, sessionGeometry(), startT, endT, {
      estimator: 'mediapipe',
      accuracyDeg: null,
      correctLinePct: null,
    })
    cb.current.onDone(record, { provenance: 'simulado', lineTimesMs: times })
  }

  return (
    <div ref={stageRef} className="reading-stage">
      <div ref={blockRef} className="reading-text" style={{ fontSize: fontPx }}>
        {text.lines.map((line, i) => (
          <p key={i} className="reading-line" data-line={i}>
            {line.split(' ').map((w, j) => (
              <span key={j} className="reading-word" data-word>{w} </span>
            ))}
          </p>
        ))}
      </div>
      <ReadingDone onDone={finish} />
    </div>
  )
}
