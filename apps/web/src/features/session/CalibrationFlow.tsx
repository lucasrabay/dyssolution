// Gaze calibration: 9 dots that "pop" once enough steady frames are in, a
// per-person ridge fit, 5 validation dots scored in degrees (accuracy and
// precision), and the moving-dot check that says whether lines can be told
// apart. One automatic retry when it fails, then "Continuar só com voz".

import {
  analyzeRecording,
  analyzeTargetTest,
  buildTargetSteps,
  computeValidation,
  DEFAULT_PIPELINE,
  DEFAULT_VERDICT,
  targetAt,
  type GazeSample,
  type Point,
  type ScreenGeometry,
  type TargetStep,
  type TargetWindow,
} from '@dyssolution/gaze'
import {
  CALIBRATION_POINTS,
  dotCheckLayout,
  fitGazeModel,
  MIN_EFFECTIVE_HZ,
  toViewport,
  trimCalibrationRows,
  VALIDATION_POINTS,
  type CalibrationRow,
  type GazeProvider,
} from '@dyssolution/gaze/browser'
import { useCallback, useEffect, useRef, useState } from 'react'
import { fill } from '../../i18n/index.tsx'
import { Button } from '../../ui/components.tsx'
import { sessionGeometry, setCalibration, simForced, startGaze } from './engine.ts'
import { useSessionStrings } from './strings.ts'
import type { CalibrationFlowProps } from './types.ts'
import './session.css'

/** Accuracy worse than this fails the calibration (research/evidence.md: plan for 2-4°). */
const MAX_ACCURACY_DEG = 4
const SETTLE_MS = 650
const COLLECT_MIN_MS = 700
const COLLECT_MAX_MS = 2600
const ROWS_NEEDED = 14
const VALIDATE_MS = 1000
/** The reading layout's line pitch: 32 px font x 2.6 line height. */
const READING_LINE_PITCH = 83

type Phase =
  | { kind: 'intro'; hz: number | null }
  | { kind: 'error' }
  | { kind: 'running'; stage: 'calibrate' | 'validate' | 'dotcheck'; dot: Point | null; popping: boolean; note: string | null }
  | { kind: 'result'; outcome: Outcome }

interface Outcome {
  passed: boolean
  reason: 'fit' | 'accuracy' | 'lines' | null
  accuracyDeg: number | null
  precisionDeg: number | null
  accuracyXDeg: number | null
  accuracyYDeg: number | null
  correctLinePct: number | null
  effectiveHz: number | null
  pointsUsed: number
  geometry: ScreenGeometry
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('aborted', 'AbortError'))
    const id = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(id)
      reject(new DOMException('aborted', 'AbortError'))
    }, { once: true })
  })
}

function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function CalibrationFlow(props: CalibrationFlowProps) {
  if (simForced()) return <SimulatedCalibration {...props} />
  return <RealCalibration {...props} />
}

function RealCalibration({ onDone, onFallback }: CalibrationFlowProps) {
  const s = useSessionStrings()
  const [phase, setPhase] = useState<Phase>({ kind: 'intro', hz: null })
  const [attempts, setAttempts] = useState(0)
  const providerRef = useRef<GazeProvider | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const started = useRef({ wall: new Date().toISOString(), t: performance.now() })

  // Open the estimator and measure the frame rate before calibrating.
  useEffect(() => {
    let cancelled = false
    let off: (() => void) | null = null
    let timer: ReturnType<typeof setInterval> | undefined
    startGaze()
      .then((p) => {
        if (cancelled) return
        providerRef.current = p
        off = p.onFrame(() => {}) // keep the tracker processing so the rate is real
        timer = setInterval(() => setPhase((ph) => (ph.kind === 'intro' ? { kind: 'intro', hz: p.effectiveHz() } : ph)), 500)
      })
      .catch(() => {
        if (!cancelled) setPhase({ kind: 'error' })
      })
    return () => {
      cancelled = true
      off?.()
      clearInterval(timer)
      abortRef.current?.abort()
    }
  }, [])

  const run = useCallback(
    async (attempt: number) => {
      const p = providerRef.current
      if (!p) return
      abortRef.current?.abort()
      const ctl = new AbortController()
      abortRef.current = ctl
      const signal = ctl.signal
      setAttempts(attempt)
      try {
        const outcome = await calibrate(p, signal, (stage, dot, popping, note) =>
          setPhase({ kind: 'running', stage, dot, popping, note }),
        )
        if (signal.aborted) return
        if (!outcome.passed && attempt < 2) {
          setPhase({ kind: 'running', stage: 'calibrate', dot: null, popping: false, note: s.calRetrying })
          await sleep(1500, signal)
          return run(attempt + 1)
        }
        setPhase({ kind: 'result', outcome })
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setPhase({ kind: 'error' })
      }
    },
    [s.calRetrying],
  )

  const begin = () => {
    void document.documentElement.requestFullscreen?.().catch(() => undefined)
    void run(1)
  }

  const accept = (o: Outcome) => {
    onDone({
      provenance: 'real',
      startedAt: started.current.wall,
      durationMs: performance.now() - started.current.t,
      estimator: providerRef.current?.id ?? 'mediapipe',
      accuracyDeg: o.accuracyDeg,
      precisionDeg: o.precisionDeg,
      effectiveHz: o.effectiveHz,
      attempts,
      passed: o.passed,
    })
  }

  if (phase.kind === 'error') {
    return (
      <div className="sess-cal-stage">
        <div className="sess-cal-card">
          <h1 className="sess-cal-title">{s.camOther}</h1>
          <div className="sess-cal-actions">
            <Button onClick={onFallback}>{s.useVoiceOnly}</Button>
          </div>
        </div>
      </div>
    )
  }

  if (phase.kind === 'intro') {
    const ready = providerRef.current !== null
    const slow = phase.hz !== null && phase.hz < MIN_EFFECTIVE_HZ
    return (
      <div className="sess-cal-stage">
        <div className="sess-cal-card">
          <h1 className="sess-cal-title">{s.calTitle}</h1>
          <p className="sess-cal-lead">{s.calLead}</p>
          <div className="sess-cal-demo" aria-hidden="true"><span className="sess-dot sess-dot--demo" /></div>
          {slow && <p className="sess-cal-warn" role="status">{fill(s.calSlow, { hz: Math.round(phase.hz ?? 0) })}</p>}
          <div className="sess-cal-actions">
            <Button onClick={begin} disabled={!ready} autoFocus>{ready ? s.calStart : s.calPreparing}</Button>
          </div>
        </div>
      </div>
    )
  }

  if (phase.kind === 'running') {
    const label = phase.stage === 'validate' ? s.calValidating : phase.stage === 'dotcheck' ? s.calDotCheck : null
    return (
      <div className="sess-cal-stage" data-stage={phase.stage}>
        {(phase.note ?? label) && <p className="sess-cal-note" role="status">{phase.note ?? label}</p>}
        {phase.dot && (
          <span
            key={`${phase.stage}-${phase.dot.x}-${phase.dot.y}`}
            className={`sess-dot ${phase.stage === 'dotcheck' ? 'sess-dot--moving' : ''} ${phase.popping ? 'is-popping' : ''}`}
            style={{ left: phase.dot.x, top: phase.dot.y }}
            aria-hidden="true"
          />
        )}
      </div>
    )
  }

  const o = phase.outcome
  const deg = (v: number | null) => (v === null ? s.calNotRun : `${v.toFixed(1).replace('.', ',')}°`)
  const failText =
    o.reason === 'fit' ? s.calFailedFit
    : o.reason === 'accuracy' ? fill(s.calFailedAccuracy, { limit: MAX_ACCURACY_DEG })
    : o.reason === 'lines' ? fill(s.calFailedLines, { min: DEFAULT_VERDICT.minCorrectLinePct })
    : null
  return (
    <div className="sess-cal-stage sess-cal-stage--result">
      <div className="sess-cal-card sess-cal-card--wide">
        <h1 className="sess-cal-title">{s.calResultTitle}</h1>
        <p className="sess-cal-lead">{s.calResultLead}</p>
        <dl className="sess-metrics">
          <div><dt>{s.calAccuracy}</dt><dd className="sess-metric-big">{deg(o.accuracyDeg)}</dd></div>
          <div><dt>{s.calPrecision}</dt><dd>{deg(o.precisionDeg)}</dd></div>
          <div><dt>{s.calAxes}</dt><dd>{deg(o.accuracyXDeg)} / {deg(o.accuracyYDeg)}</dd></div>
          <div><dt>{s.calRate}</dt><dd>{o.effectiveHz === null ? s.calNotRun : fill(s.valueHz, { hz: Math.round(o.effectiveHz) })}</dd></div>
          <div><dt>{s.calDotCheckRow}</dt><dd>{o.correctLinePct === null ? s.calNotRun : `${Math.round(o.correctLinePct)}%`}</dd></div>
          <div><dt>{s.calPoints}</dt><dd>{o.pointsUsed} / {VALIDATION_POINTS.length}</dd></div>
        </dl>
        <p className={`sess-cal-verdict ${o.passed ? 'is-ok' : 'is-bad'}`} role="status">{o.passed ? s.calPassed : failText}</p>
        <p className="sess-cal-foot">
          {fill(s.calAssumption, { screen: o.geometry.screenWidthCm, dist: Math.round(o.geometry.distanceCm) })}
        </p>
        <div className="sess-cal-actions">
          {o.passed ? (
            <>
              <Button onClick={() => accept(o)} autoFocus>{s.calContinue}</Button>
              <Button variant="secondary" onClick={() => void run(attempts + 1)}>{s.calRedo}</Button>
            </>
          ) : (
            <>
              <Button onClick={() => void run(attempts + 1)} autoFocus>{s.calRedo}</Button>
              <Button variant="secondary" onClick={onFallback}>{s.useVoiceOnly}</Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

type Show = (stage: 'calibrate' | 'validate' | 'dotcheck', dot: Point | null, popping: boolean, note: string | null) => void

/** The whole measurement: calibration dots, fit, validation, dot check. */
async function calibrate(p: GazeProvider, signal: AbortSignal, show: Show): Promise<Outcome> {
  const width = window.innerWidth
  const height = window.innerHeight
  const geometry = sessionGeometry()
  const center = { x: width / 2, y: height / 2 }
  const pop = prefersReducedMotion() ? 120 : 260
  setCalibration(null)

  // 1. Calibration dots: features while the eyes rest on each dot.
  const rows: CalibrationRow[] = []
  let collecting: { target: number; x: number; y: number } | null = null
  const offFrames = p.onFrame((f) => {
    if (collecting && f.face?.features) rows.push({ ...collecting, features: f.face.features })
  })
  try {
    show('calibrate', null, false, null)
    await sleep(400, signal)
    for (let i = 0; i < CALIBRATION_POINTS.length; i++) {
      const dot = toViewport(CALIBRATION_POINTS[i], width, height)
      show('calibrate', dot, false, null)
      await sleep(SETTLE_MS, signal)
      const before = rows.length
      collecting = { target: i, ...dot }
      const t0 = performance.now()
      while (performance.now() - t0 < COLLECT_MAX_MS) {
        await sleep(50, signal)
        if (performance.now() - t0 >= COLLECT_MIN_MS && rows.length - before >= ROWS_NEEDED) break
      }
      collecting = null
      show('calibrate', dot, true, null)
      await sleep(pop, signal)
    }
  } finally {
    collecting = null
    offFrames()
  }

  const model = fitGazeModel(trimCalibrationRows(rows))
  const effectiveHz = p.effectiveHz()
  const fail = (reason: Outcome['reason'], extra: Partial<Outcome> = {}): Outcome => ({
    passed: false, reason, accuracyDeg: null, precisionDeg: null, accuracyXDeg: null, accuracyYDeg: null,
    correctLinePct: null, effectiveHz, pointsUsed: 0, geometry, ...extra,
  })
  if (!model) return fail('fit')
  p.setModel(model)

  // 2. Validation dots: predicted gaze against known targets, in degrees.
  const samples: GazeSample[] = []
  const offSamples = p.onSample((smp) => samples.push(smp))
  const windows: TargetWindow[] = []
  try {
    for (const v of VALIDATION_POINTS) {
      const dot = toViewport(v, width, height)
      show('validate', dot, false, null)
      await sleep(SETTLE_MS + 100, signal)
      const tStart = performance.now()
      await sleep(VALIDATE_MS, signal)
      windows.push({ ...dot, tStart, tEnd: performance.now() })
      show('validate', dot, true, null)
      await sleep(pop, signal)
    }
  } finally {
    offSamples()
  }
  const validation = computeValidation(samples, windows, geometry, center)
  samples.length = 0
  const base: Partial<Outcome> = {
    accuracyDeg: validation.accuracyDeg,
    precisionDeg: validation.precisionRmsDeg,
    accuracyXDeg: validation.accuracyXDeg,
    accuracyYDeg: validation.accuracyYDeg,
    pointsUsed: validation.pointsUsed,
  }
  if (validation.accuracyDeg === null || validation.pointsUsed < 4 || validation.accuracyDeg > MAX_ACCURACY_DEG) {
    p.setModel(null)
    return fail('accuracy', base)
  }

  // 3. Dot check: a dot that steps along text-like lines, like a reader.
  const layout = dotCheckLayout({
    width, height, lines: 4, wordsPerLine: 6, linePitch: READING_LINE_PITCH, columnWidth: Math.min(700, width - 160),
  })
  show('dotcheck', null, false, null)
  await sleep(1200, signal)
  const t0 = performance.now() + 600
  const steps: TargetStep[] = buildTargetSteps(layout, { t0, pauseMs: 380, lineStartExtraMs: 250 })
  const end = steps[steps.length - 1].tOff
  show('dotcheck', { x: steps[0].x, y: steps[0].y }, false, null)
  const dotSamples: GazeSample[] = []
  const offDot = p.onSample((smp) => dotSamples.push(smp))
  try {
    let shown: TargetStep | null = null
    while (performance.now() < end + 300) {
      await new Promise<void>((r) => requestAnimationFrame(() => r()))
      if (signal.aborted) throw new DOMException('aborted', 'AbortError')
      const step = targetAt(steps, performance.now())
      if (step && step !== shown) {
        shown = step
        show('dotcheck', { x: step.x, y: step.y }, false, null)
      }
    }
  } finally {
    offDot()
  }
  show('dotcheck', null, false, null)
  const analysis = analyzeRecording(dotSamples, layout.lines, geometry, DEFAULT_PIPELINE)
  const test = analyzeTargetTest(analysis, steps, layout.lines, geometry, { maxLagMs: 600, stepMs: 20 })
  dotSamples.length = 0
  const correctLinePct = test.sweepCorrectLinePct
  const outcome: Outcome = {
    passed: correctLinePct === null || correctLinePct >= DEFAULT_VERDICT.minCorrectLinePct,
    reason: null,
    accuracyDeg: validation.accuracyDeg,
    precisionDeg: validation.precisionRmsDeg,
    accuracyXDeg: validation.accuracyXDeg,
    accuracyYDeg: validation.accuracyYDeg,
    correctLinePct,
    effectiveHz: p.effectiveHz() ?? effectiveHz,
    pointsUsed: validation.pointsUsed,
    geometry,
  }
  if (!outcome.passed) {
    p.setModel(null)
    return { ...outcome, reason: 'lines' }
  }
  setCalibration({
    model,
    accuracyDeg: outcome.accuracyDeg,
    precisionDeg: outcome.precisionDeg,
    accuracyXDeg: outcome.accuracyXDeg,
    accuracyYDeg: outcome.accuracyYDeg,
    correctLinePct,
    effectiveHz: outcome.effectiveHz,
    geometry,
    at: performance.now(),
  })
  return outcome
}

/** Stand-in for `?sim=1`: the dot sequence with no camera behind it. */
function SimulatedCalibration({ onDone }: CalibrationFlowProps) {
  const [i, setI] = useState(0)
  const started = useState(() => ({ wall: new Date().toISOString(), t: performance.now() }))[0]
  useEffect(() => {
    if (i >= CALIBRATION_POINTS.length) {
      onDone({
        provenance: 'simulado', startedAt: started.wall, durationMs: performance.now() - started.t,
        estimator: 'mediapipe', accuracyDeg: 2.1, precisionDeg: 0.6, effectiveHz: 28, attempts: 1, passed: true,
      })
      return
    }
    const id = setTimeout(() => setI(i + 1), 600)
    return () => clearTimeout(id)
  }, [i, onDone, started])
  const p = CALIBRATION_POINTS[Math.min(i, CALIBRATION_POINTS.length - 1)]
  return (
    <div className="sess-cal-stage">
      <span key={i} className="sess-dot" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} aria-hidden="true" />
    </div>
  )
}

