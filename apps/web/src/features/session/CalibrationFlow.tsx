// Gaze calibration: 13 dots that "pop" once enough steady frames are in, a
// per-person fit inside each estimator, 5 validation dots scored in degrees
// (accuracy and precision), and the moving-dot check that says whether lines
// can be told apart. The dot steps over the words of a text laid out exactly
// as the readings will be, so the check is made on the lines that are read.
// Every running estimator is calibrated side by side and
// the one with the better dot check is kept (docs/decisions/0002). One
// automatic retry when it fails, then "Continuar só com voz".
//
// With `?sim=1` the same flow runs on the gaze package's simulated estimator,
// faster, and the result is labelled 'simulado'.

import {
  analyzeRecording,
  analyzeTargetTest,
  buildTargetSteps,
  CALIBRATION_LIMITS,
  computeValidation,
  DEFAULT_PIPELINE,
  DEFAULT_VERDICT,
  QUALITY_LIMITS,
  targetAt,
  type GazeSample,
  type Point,
  type ReadingText,
  type ScreenGeometry,
  type TargetStep,
  type TargetWindow,
  type ValidationResult,
} from '@dyssolution/gaze'
import {
  CALIBRATION_POINTS,
  PROVIDER_LABELS,
  setTruthTarget,
  toViewport,
  VALIDATION_POINTS,
  type ProviderId,
} from '@dyssolution/gaze/browser'
import { useCallback, useEffect, useRef, useState } from 'react'
import { fill } from '../../i18n/index.tsx'
import { Button, OperatorTools } from '../../ui/components.tsx'
import {
  chooseEstimator,
  contractEstimator,
  runningEstimators,
  screenWidthInUse,
  sessionGeometry,
  setCalibration,
  setCheck,
  simForced,
  startCandidates,
  startGaze,
  type Estimator,
  type ScreenWidthSource,
  simCalibrationFault,
} from './engine.ts'
import { DOT_CHECK_PROBE, measureTextInPlace } from './layout.ts'
import { useSessionStrings } from './strings.ts'
import type { CalibrationFlowProps, CalibrationFailure } from './types.ts'
import './session.css'

type SessionStrings = ReturnType<typeof useSessionStrings>

/** The calibration note says where the screen width came from: guessed widths say so. */
const SCREEN_NOTE: Record<ScreenWidthSource, (s: SessionStrings) => string> = {
  given: (s) => s.calScreenMeasured,
  measured: (s) => s.calScreenMeasured,
  estimated: (s) => s.calScreenEstimated,
  assumed: (s) => s.calAssumption,
}

/** Accuracy worse than this fails the calibration. Fixed in the gaze package, with the other limits. */
const MAX_ACCURACY_DEG = CALIBRATION_LIMITS.maxAccuracyDeg
const ROWS_NEEDED = 14
/** After fullscreen is granted the viewport takes a moment to reach its new size. */
const FULLSCREEN_SETTLE_MS = 250

interface Timing {
  settleMs: number
  collectMinMs: number
  collectMaxMs: number
  validateMs: number
  dotPauseMs: number
  lineStartExtraMs: number
}

const REAL_TIMING: Timing = { settleMs: 650, collectMinMs: 700, collectMaxMs: 2600, validateMs: 1000, dotPauseMs: 380, lineStartExtraMs: 250 }
/** The simulated eye lands on a target 110 ms after it appears, so the dots can be quicker. */
const SIM_TIMING: Timing = { settleMs: 250, collectMinMs: 300, collectMaxMs: 1200, validateMs: 500, dotPauseMs: 220, lineStartExtraMs: 120 }

type Phase =
  | { kind: 'intro'; hz: number | null }
  | { kind: 'error' }
  | { kind: 'running'; stage: 'calibrate' | 'validate' | 'dotcheck'; dot: Point | null; popping: boolean; note: string | null }
  | { kind: 'result'; outcome: Outcome }

interface Outcome {
  passed: boolean
  /** The estimator kept (or, on failure, the best one tried); null when none could be fitted. */
  estimator: ProviderId | null
  /** How many estimators were calibrated side by side. */
  compared: number
  reason: 'fit' | 'accuracy' | 'lines' | null
  accuracyDeg: number | null
  precisionDeg: number | null
  accuracyXDeg: number | null
  accuracyYDeg: number | null
  correctLinePct: number | null
  effectiveHz: number | null
  pointsUsed: number
  geometry: ScreenGeometry
  /** On a 'lines' failure: the estimators whose check dots passed, so a retry can redo only the moving dot. */
  validated?: Trial[]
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
  return <RealCalibration {...props} />
}

function RealCalibration({ probe, onDone, onFallback, onFailed }: CalibrationFlowProps) {
  const s = useSessionStrings()
  // Every failed round, kept for the session file (onFailed) when both fail.
  const failures = useRef<CalibrationFailure[]>([])
  const failedRef = useRef(onFailed)
  failedRef.current = onFailed
  const probeRef = useRef(probe)
  probeRef.current = probe
  const [phase, setPhase] = useState<Phase>({ kind: 'intro', hz: null })
  const [attempts, setAttempts] = useState(0)
  const [ready, setReady] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const started = useRef({ wall: new Date().toISOString(), t: performance.now() })

  // Open the estimator and measure the frame rate before calibrating.
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setInterval> | undefined
    startGaze()
      .then((est) => {
        if (cancelled) return
        // The other estimators load meanwhile; those ready when the dots start take part.
        startCandidates()
        setReady(true)
        timer = setInterval(() => setPhase((ph) => (ph.kind === 'intro' ? { kind: 'intro', hz: est.effectiveHz() } : ph)), 500)
      })
      .catch(() => {
        if (!cancelled) setPhase({ kind: 'error' })
      })
    return () => {
      cancelled = true
      clearInterval(timer)
      abortRef.current?.abort()
      setTruthTarget(null)
    }
  }, [])

  const run = useCallback(
    async (attempt: number, resume: Trial[] | null = null) => {
      const estimators = runningEstimators()
      if (estimators.length === 0) return setPhase({ kind: 'error' })
      abortRef.current?.abort()
      const ctl = new AbortController()
      abortRef.current = ctl
      const signal = ctl.signal
      setAttempts(attempt)
      try {
        const outcome = await calibrate(estimators, probeRef.current ?? DOT_CHECK_PROBE, signal, (stage, dot, popping, note) =>
          setPhase({ kind: 'running', stage, dot, popping, note }),
          resume,
        )
        if (signal.aborted) return
        // Pass or fail, the session's record reports how the dot check ended.
        setCheck({
          estimator: outcome.estimator ? contractEstimator(outcome.estimator) : null,
          correctLinePct: outcome.correctLinePct,
          passed: outcome.passed,
        })
        if (!outcome.passed) {
          failures.current.push({
            attempt,
            reason: outcome.reason,
            estimator: outcome.estimator,
            compared: outcome.compared,
            accuracyDeg: outcome.accuracyDeg,
            precisionDeg: outcome.precisionDeg,
            accuracyXDeg: outcome.accuracyXDeg,
            accuracyYDeg: outcome.accuracyYDeg,
            correctLinePct: outcome.correctLinePct,
            effectiveHz: outcome.effectiveHz,
            pointsUsed: outcome.pointsUsed,
            screenWidthCm: outcome.geometry.screenWidthCm,
            distanceCm: outcome.geometry.distanceCm,
          })
        }
        // The automatic retry redoes only what failed, and never a round that
        // cannot go better by repeating it:
        //   'lines'     the dots were fine: only the moving dot again;
        //   'accuracy'  the fit was off: a full round;
        //   'fit'       no usable face frames: the light or the position has
        //               to change first, so straight to the screen with the tip.
        if (!outcome.passed && attempt < 2 && outcome.reason !== 'fit') {
          const again = outcome.reason === 'lines' && outcome.validated?.length ? outcome.validated : null
          setPhase({ kind: 'running', stage: 'calibrate', dot: null, popping: false, note: again ? s.calRetryDotCheck : s.calRetrying })
          // Long enough to read: it is the only thing on the screen.
          await sleep(3000, signal)
          return run(attempt + 1, again)
        }
        setPhase({ kind: 'result', outcome })
        if (!outcome.passed) failedRef.current?.(failures.current.slice())
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setPhase({ kind: 'error' })
      }
    },
    [s.calRetrying, s.calRetryDotCheck],
  )

  const begin = async () => {
    // The dots are placed by the size of the viewport, so it has to have its
    // fullscreen size before the first one is shown.
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      const entered = await document.documentElement.requestFullscreen().then(() => true, () => false)
      if (entered) await new Promise((resolve) => setTimeout(resolve, FULLSCREEN_SETTLE_MS))
    }
    void run(1)
  }

  const accept = (o: Outcome) => {
    onDone({
      provenance: simForced() ? 'simulado' : 'real',
      startedAt: started.current.wall,
      durationMs: performance.now() - started.current.t,
      estimator: contractEstimator(o.estimator ?? 'mediapipe'),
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
    const slow = phase.hz !== null && phase.hz < QUALITY_LIMITS.minSamplesPerSecond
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
    : o.reason === 'accuracy' ? fill(s.calFailedAccuracy, { value: o.accuracyDeg === null ? '?' : o.accuracyDeg.toFixed(1).replace('.', ','), limit: MAX_ACCURACY_DEG })
    : o.reason === 'lines' ? fill(s.calFailedLines, { value: o.correctLinePct === null ? '?' : Math.round(o.correctLinePct), min: DEFAULT_VERDICT.minCorrectLinePct })
    : null
  const tip = o.reason === 'fit' ? s.calTipFit : o.reason === 'accuracy' ? s.calTipAccuracy : o.reason === 'lines' ? s.calTipLines : null
  return (
    <div className="sess-cal-stage sess-cal-stage--result">
      <div className="sess-cal-card sess-cal-card--wide">
        {/* The reader sees a plain verdict; the degrees are for the adult (docs/ux/usability-review.md, item 12). */}
        <h1 className="sess-cal-title">{o.passed ? s.calReadyTitle : s.calRetryTitle}</h1>
        {o.passed ? (
          <p className="sess-cal-verdict is-ok" role="status">{s.calPassed}</p>
        ) : (
          <>
            {/* Not the reader's fault, one thing to change, and the reason for the adult, unfolded (test log T20). */}
            <p className="sess-cal-lead" role="status">{s.calNotYourFault}</p>
            {tip && <p className="sess-cal-tip">{tip}</p>}
            {failText && <p className="sess-cal-verdict is-bad">{fill(s.calForAdult, { reason: failText })}</p>}
          </>
        )}
        <div className="sess-cal-actions">
          {o.passed ? (
            <Button onClick={() => accept(o)} autoFocus>{s.calContinue}</Button>
          ) : (
            <>
              <Button onClick={() => void run(attempts + 1)} autoFocus>{s.calRedo}</Button>
              <Button variant="secondary" onClick={onFallback}>{s.useVoiceOnly}</Button>
            </>
          )}
        </div>
        <OperatorTools defaultOpen={!o.passed}>
        <p className="sess-cal-lead">{s.calResultLead}</p>
        <dl className="sess-metrics">
          <div><dt>{s.calAccuracy}</dt><dd className="sess-metric-big">{deg(o.accuracyDeg)}</dd></div>
          <div><dt>{s.calPrecision}</dt><dd>{deg(o.precisionDeg)}</dd></div>
          <div><dt>{s.calAxes}</dt><dd>{deg(o.accuracyXDeg)} / {deg(o.accuracyYDeg)}</dd></div>
          <div><dt>{s.calRate}</dt><dd>{o.effectiveHz === null ? s.calNotRun : fill(s.valueHz, { hz: Math.round(o.effectiveHz) })}</dd></div>
          <div><dt>{s.calDotCheckRow}</dt><dd>{o.correctLinePct === null ? s.calNotRun : `${Math.round(o.correctLinePct)}%`}</dd></div>
          <div><dt>{s.calPoints}</dt><dd>{o.pointsUsed} / {VALIDATION_POINTS.length}</dd></div>
          {o.estimator && (
            <div>
              <dt>{s.calEstimator}</dt>
              <dd>{o.compared > 1 ? fill(s.calEstimatorOf, { name: PROVIDER_LABELS[o.estimator], n: o.compared }) : PROVIDER_LABELS[o.estimator]}</dd>
            </div>
          )}
        </dl>
        {simForced() && <p className="sess-cal-foot" role="note">{s.calSimulatedResult}</p>}
        <p className="sess-cal-foot">
          {fill(SCREEN_NOTE[screenWidthInUse().source](s), { screen: Math.round(o.geometry.screenWidthCm), dist: Math.round(o.geometry.distanceCm) })}
        </p>
        {o.passed && <Button variant="secondary" onClick={() => void run(attempts + 1)}>{s.calRedo}</Button>}
        </OperatorTools>
      </div>
    </div>
  )
}

type Show = (stage: 'calibrate' | 'validate' | 'dotcheck', dot: Point | null, popping: boolean, note: string | null) => void

/** One estimator's way through validation and the dot check. */
interface Trial {
  est: Estimator
  validation: ValidationResult | null
  correctLinePct: number | null
}

/** Calibration dots after which a round with no face frame at all stops. */
const NO_FACE_STOP_AFTER = 3

/**
 * Whether the check dots can still pass with `left` dots to go, if every one
 * of them were used and had no error at all. False means the round is lost.
 */
export function canStillPass(v: ValidationResult, left: number): boolean {
  if (v.pointsUsed + left < CALIBRATION_LIMITS.minValidationPoints) return false
  const sum = (v.accuracyDeg ?? 0) * v.pointsUsed
  return sum <= MAX_ACCURACY_DEG * (v.pointsUsed + left)
}

function validationPasses(v: ValidationResult | null): boolean {
  return !!v && v.accuracyDeg !== null && v.pointsUsed >= CALIBRATION_LIMITS.minValidationPoints && v.accuracyDeg <= MAX_ACCURACY_DEG
}

/** A dot check that could not be scored has not shown that lines can be told apart, so it does not pass. */
function linesPass(t: Trial): boolean {
  return t.correctLinePct !== null && t.correctLinePct >= DEFAULT_VERDICT.minCorrectLinePct
}

/** Better first: right-line share, then accuracy. A dot check that could not be scored ranks last. */
function compareTrials(a: Trial, b: Trial): number {
  const pa = a.correctLinePct ?? -1
  const pb = b.correctLinePct ?? -1
  if (pa !== pb) return pb - pa
  return (a.validation?.accuracyDeg ?? Infinity) - (b.validation?.accuracyDeg ?? Infinity)
}

/** Collects each estimator's samples while `run` goes. */
async function recordEach(
  estimators: readonly Estimator[],
  run: (soFar: ReadonlyMap<Estimator, GazeSample[]>) => Promise<void>,
): Promise<Map<Estimator, GazeSample[]>> {
  const samples = new Map<Estimator, GazeSample[]>(estimators.map((e) => [e, []]))
  const offs = estimators.map((e) => e.onSample((smp) => samples.get(e)?.push(smp)))
  try {
    await run(samples)
    return samples
  } finally {
    offs.forEach((off) => off())
  }
}

/** The whole measurement: calibration dots, fit, validation, dot check, choice of estimator. */
async function calibrate(
  estimators: readonly Estimator[],
  probe: ReadingText,
  signal: AbortSignal,
  show: Show,
  /** Estimators fitted and validated in the round before: only the moving-dot check runs again. */
  resume: Trial[] | null = null,
): Promise<Outcome> {
  const timing = simForced() ? SIM_TIMING : REAL_TIMING
  const width = window.innerWidth
  const height = window.innerHeight
  const geometry = sessionGeometry()
  const center = { x: width / 2, y: height / 2 }
  const pop = prefersReducedMotion() ? 120 : 260
  // Where the eyes should be now. Only the simulated estimator reads it.
  const fault = simCalibrationFault()
  const target = (dot: Point | null) => setTruthTarget(fault === 'falha' ? null : dot)
  // `?sim=1&calibracao=linhas`: the moving dot is missed on the first round only.
  const dotTarget = (dot: Point | null) => setTruthTarget(fault === 'falha' || (fault === 'linhas' && !resume) ? null : dot)
  if (!resume) setCalibration(null)

  const fail = (reason: Outcome['reason'], best: Trial | null, validated?: Trial[]): Outcome => ({
    passed: false,
    reason,
    estimator: best?.est.id ?? null,
    compared: estimators.length,
    accuracyDeg: best?.validation?.accuracyDeg ?? null,
    precisionDeg: best?.validation?.precisionRmsDeg ?? null,
    accuracyXDeg: best?.validation?.accuracyXDeg ?? null,
    accuracyYDeg: best?.validation?.accuracyYDeg ?? null,
    correctLinePct: best?.correctLinePct ?? null,
    effectiveHz: (best?.est ?? estimators[0]).effectiveHz(),
    pointsUsed: best?.validation?.pointsUsed ?? 0,
    geometry,
    validated,
  })

  /** Steps 1 and 2: the calibration dots and the check dots. The validated trials, or the failed outcome. */
  async function fitAndValidate(): Promise<Trial[] | Outcome> {
    // 1. Calibration dots: every estimator pairs its frames with the dot while the eyes rest on it.
    let collecting: Point | null = null
    let leadFrames = 0
    let dotsDone = 0
    const lead = estimators[0]
    const offs = estimators.map((e) =>
      e.onSample((smp) => {
        if (!collecting) return
        e.provider.addCalibrationPoint(collecting.x, collecting.y)
        if (e === lead && smp.confidence !== 0 && e.faceBox() !== null) leadFrames += 1
      }),
    )
    try {
      show('calibrate', null, false, null)
      await sleep(400, signal)
      for (const point of CALIBRATION_POINTS) {
        const dot = toViewport(point, width, height)
        show('calibrate', dot, false, null)
        target(dot)
        await sleep(timing.settleMs, signal)
        const before = leadFrames
        collecting = dot
        const t0 = performance.now()
        while (performance.now() - t0 < timing.collectMaxMs) {
          await sleep(50, signal)
          if (performance.now() - t0 >= timing.collectMinMs && leadFrames - before >= ROWS_NEEDED) break
        }
        collecting = null
        show('calibrate', dot, true, null)
        await sleep(pop, signal)
        // No usable face frame on the first dots: the fit cannot work, so stop
        // here rather than run all 13 (the tip on the screen says what to change).
        dotsDone += 1
        if (dotsDone === NO_FACE_STOP_AFTER && leadFrames === 0) return fail('fit', null)
      }
    } finally {
      collecting = null
      offs.forEach((off) => off())
    }
    target(null)

    for (const e of estimators) e.provider.fitCalibration()
    // A provider keeps its previous model when a fit fails, so the example count is the test.
    const fitted = estimators.filter((e) => e.provider.isCalibrated() && e.provider.getCalibrationSamples() >= CALIBRATION_POINTS.length)
    if (fitted.length === 0) return fail('fit', null)

    // 2. Validation dots: predicted gaze against known targets, in degrees.
    const windows: TargetWindow[] = []
    let hopeless = false
    const valSamples = await recordEach(fitted, async (soFar) => {
      for (const [i, v] of VALIDATION_POINTS.entries()) {
        const dot = toViewport(v, width, height)
        show('validate', dot, false, null)
        target(dot)
        await sleep(timing.settleMs + 100, signal)
        const tStart = performance.now()
        await sleep(timing.validateMs, signal)
        windows.push({ ...dot, tStart, tEnd: performance.now() })
        show('validate', dot, true, null)
        await sleep(pop, signal)
        // Stop as soon as no estimator can pass any more, even with no error on the dots left.
        const left = VALIDATION_POINTS.length - i - 1
        if (left > 0 && fitted.every((e) => !canStillPass(computeValidation(soFar.get(e) ?? [], windows, geometry, center), left))) {
          hopeless = true
          break
        }
      }
    })
    target(null)
    const trials: Trial[] = fitted.map((est) => ({
      est,
      validation: computeValidation(valSamples.get(est) ?? [], windows, geometry, center),
      correctLinePct: null,
    }))
    const validated = hopeless ? [] : trials.filter((t) => validationPasses(t.validation))
    if (validated.length === 0) return fail('accuracy', [...trials].sort(compareTrials)[0])
    return validated
  }

  try {
    const validated = resume ? resume.map((t) => ({ ...t, correctLinePct: null })) : await fitAndValidate()
    if (!Array.isArray(validated)) return validated

    // 3. Dot check: a dot that steps over the words of the probe text, laid
    // out as the readings will be, the way a reader's eyes would.
    const layout = await measureTextInPlace(probe)
    if (layout.words.length === 0) return fail('lines', [...validated].sort(compareTrials)[0], validated)
    show('dotcheck', null, false, null)
    await sleep(1200, signal)
    const t0 = performance.now() + 600
    const steps: TargetStep[] = buildTargetSteps(layout, { t0, pauseMs: timing.dotPauseMs, lineStartExtraMs: timing.lineStartExtraMs })
    const end = steps[steps.length - 1].tOff
    show('dotcheck', { x: steps[0].x, y: steps[0].y }, false, null)
    const dotSamples = await recordEach(validated.map((t) => t.est), async () => {
      let shown: TargetStep | null = null
      while (performance.now() < end + 300) {
        await new Promise<void>((r) => requestAnimationFrame(() => r()))
        if (signal.aborted) throw new DOMException('aborted', 'AbortError')
        const step = targetAt(steps, performance.now())
        if (step && step !== shown) {
          shown = step
          show('dotcheck', { x: step.x, y: step.y }, false, null)
          dotTarget({ x: step.x, y: step.y })
        }
      }
    })
    show('dotcheck', null, false, null)
    target(null)
    for (const t of validated) {
      const analysis = analyzeRecording(dotSamples.get(t.est) ?? [], layout.lines, geometry, DEFAULT_PIPELINE)
      t.correctLinePct = analyzeTargetTest(analysis, steps, layout.lines, geometry, { maxLagMs: 600, stepMs: 20 }).sweepCorrectLinePct
    }

    // 4. Keep the best estimator that separates the lines; the others stop.
    const ranked = [...validated].sort(compareTrials)
    const winner = ranked.find(linesPass)
    if (!winner) return fail('lines', ranked[0], validated)
    const v = winner.validation as ValidationResult
    const outcome: Outcome = {
      passed: true,
      reason: null,
      estimator: winner.est.id,
      compared: estimators.length,
      accuracyDeg: v.accuracyDeg,
      precisionDeg: v.precisionRmsDeg,
      accuracyXDeg: v.accuracyXDeg,
      accuracyYDeg: v.accuracyYDeg,
      correctLinePct: winner.correctLinePct,
      effectiveHz: winner.est.effectiveHz(),
      pointsUsed: v.pointsUsed,
      geometry,
    }
    chooseEstimator(winner.est.id)
    setCalibration({
      estimator: winner.est.id,
      accuracyDeg: outcome.accuracyDeg,
      precisionDeg: outcome.precisionDeg,
      accuracyXDeg: outcome.accuracyXDeg,
      accuracyYDeg: outcome.accuracyYDeg,
      correctLinePct: outcome.correctLinePct,
      effectiveHz: outcome.effectiveHz,
      geometry,
      at: performance.now(),
    })
    return outcome
  } finally {
    target(null)
  }
}
