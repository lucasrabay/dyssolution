// The page's camera, its gaze estimators and the calibration they carry from
// the calibration step to the readings. The camera, the frame clock and the
// estimators themselves are the gaze package's (`@dyssolution/gaze/browser`,
// registry + providers); this file only decides which ones run, fans their
// samples out to the screens and keeps the calibration result. Everything
// here lives in memory for the length of the page: no frames, samples or
// models are stored or sent.
//
// Estimators (docs/decisions/0002): MediaPipe runs from the environment check
// on. Calibration also starts every other registered estimator (WebGazer),
// calibrates them side by side, and keeps the one with the better dot check;
// the others are stopped so the reading runs one estimator at full rate.
// `?estimator=mediapipe` (or `webgazer`) runs that one only.
//
// `?sim=1` replaces the camera with a blank in-page picture and the
// estimators with the package's SyntheticProvider, which follows whatever the
// screen shows (setTruthTarget). The whole flow then runs on simulated gaze,
// and every result is labelled 'simulado'.

import type { ScanpathOptions } from '@dyssolution/gaze/testing'
import type { EstimatorCheck, EstimatorId, GazeSample, ReadingRecord, ScreenGeometry, SessionRecord } from '@dyssolution/gaze'
import {
  attachStream,
  availableProviders,
  createProvider,
  LumaProbe,
  openCamera,
  RateMeter,
  screenGeometry,
  setTruthTarget,
  stopCamera,
  type AppGazeProvider,
  type FaceBox,
  type ProviderId,
} from '@dyssolution/gaze/browser'
import './providers.ts'
import { assembleSessionRecord, NO_CHECK } from './record.ts'
import { estimateScreenWidth, readScreen, type ScreenSizeEstimate } from './screenSize.ts'

export interface GazeCalibration {
  /** The estimator that won the calibration and runs the readings. */
  estimator: ProviderId
  accuracyDeg: number | null
  precisionDeg: number | null
  accuracyXDeg: number | null
  accuracyYDeg: number | null
  /** Dot check: % of fixations given the right line by counting sweeps; null when not run. */
  correctLinePct: number | null
  effectiveHz: number | null
  geometry: ScreenGeometry
  /** performance.now() of the calibration. */
  at: number
}

export type CameraErrorKind = 'denied' | 'no-device' | 'in-use' | 'unsupported' | 'other'

export class CameraError extends Error {
  readonly kind: CameraErrorKind
  constructor(kind: CameraErrorKind, message: string) {
    super(message)
    this.kind = kind
    this.name = 'CameraError'
  }
}

function classify(err: unknown): CameraError {
  if (err instanceof CameraError) return err
  const name = err instanceof DOMException ? err.name : ''
  const message = err instanceof Error ? err.message : String(err)
  if (name === 'NotAllowedError' || name === 'SecurityError') return new CameraError('denied', message)
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return new CameraError('no-device', message)
  if (name === 'NotReadableError' || name === 'AbortError') return new CameraError('in-use', message)
  return new CameraError('other', message)
}

/** One running estimator, as the screens see it. */
export interface Estimator {
  readonly id: ProviderId
  readonly provider: AppGazeProvider
  /** Gaze samples (viewport CSS px once calibrated). Returns the unsubscribe function. */
  onSample(cb: (sample: GazeSample) => void): () => void
  /** Frames per second with a usable face, over the last 2 s. */
  effectiveHz(): number | null
  /** Face in the most recent frame, as fractions of the frame (unmirrored). */
  faceBox(): FaceBox | null
}

class RunningEstimator implements Estimator {
  readonly id: ProviderId
  readonly provider: AppGazeProvider
  private readonly subs = new Set<(sample: GazeSample) => void>()
  private readonly valid = new RateMeter(2000)
  stopped = false

  constructor(provider: AppGazeProvider) {
    this.provider = provider
    this.id = provider.id
    // Providers have no way to unsubscribe, so each gets one listener for life.
    provider.onSample((sample) => {
      if (this.stopped) return
      if (sample.confidence !== 0 && (sample.x !== null || provider.getFaceBox() !== null)) this.valid.push(sample.t)
      for (const cb of this.subs) cb(sample)
    })
  }

  onSample(cb: (sample: GazeSample) => void): () => void {
    this.subs.add(cb)
    return () => {
      this.subs.delete(cb)
    }
  }

  effectiveHz(): number | null {
    return this.valid.hz(performance.now())
  }

  faceBox(): FaceBox | null {
    return this.provider.getFaceBox()
  }

  stop(): void {
    this.stopped = true
    this.subs.clear()
    this.provider.stop()
  }
}

/** Interval of the blank picture that stands in for the camera with `?sim=1`. */
const SIM_FRAME_MS = 33

let stream: MediaStream | null = null
let video: HTMLVideoElement | null = null
let simTimer: ReturnType<typeof setInterval> | null = null
let opening: Promise<HTMLVideoElement> | null = null
const estimators = new Map<ProviderId, RunningEstimator>()
const starting = new Map<ProviderId, Promise<RunningEstimator>>()
let active: ProviderId | null = null
let calibration: GazeCalibration | null = null
/**
 * The reader's recent distances from the screen, cm, newest last: the
 * environment check reads one 5 times a second. The degrees use their median,
 * never the last one alone: that one is read as the reader reaches for
 * Continuar, often leaning in, and a 47 cm reading for a 60 cm reader made a
 * 3.6 degree calibration read 4.6 and fail.
 */
let distanceReadings: number[] = []
/** About 5 s of readings: long enough to outvote a lean, short enough to follow a move. */
const DISTANCE_WINDOW = 25
/** Measured during onboarding; a property of the laptop, so it outlives one reader. */
let screenWidthCm: number | null = null
/** How the last dot check ended, pass or fail: what the session record reports. */
let check: EstimatorCheck = NO_CHECK
let startedAt: string | null = null
/** The readings of the session so far, in the order they were read. */
let readings: ReadingRecord[] = []
let lastRecord: SessionRecord | null = null
let luma:{ probe: LumaProbe; value: number | null; at: number } | null = null

function params(): URLSearchParams {
  return new URLSearchParams(location.search)
}

/** `?sim=1`: every gaze step runs on simulated gaze, labelled 'simulado'. */
export function simForced(): boolean {
  return params().get('sim') === '1'
}

/**
 * `?sim=1&calibracao=falha`: the simulated gaze ignores every dot, so both
 * rounds fail on the check dots. `?sim=1&calibracao=linhas`: it misses only the
 * moving dot, and only on the first round. For seeing the failure and retry
 * screens and the file they save (test log T20, T21) without a camera.
 */
export function simCalibrationFault(): 'falha' | 'linhas' | null {
  if (!simForced()) return null
  const v = params().get('calibracao')
  return v === 'falha' || v === 'linhas' ? v : null
}

/**
 * The simulated reader behind `?sim=1` (demo and tests only, labelled
 * 'simulado'). `&leitor=dislexia` plays a slow, effortful reader: longer
 * fixations that grow with word length, refixations and more regressions, as
 * described for dyslexic readers in the literature. It is a made-up reader, not anyone's data.
 */
export function simReader(): ScanpathOptions {
  if (params().get('leitor') === 'dislexia') {
    return { fixationMs: [300, 520], saccadeMs: 40, returnSweepMs: 160, regressionProb: 0.3, refixationProb: 0.75, msPerPx: 3 }
  }
  return { fixationMs: [300, 420], saccadeMs: 30, returnSweepMs: 50, regressionProb: 0.08 }
}

/** The estimator the environment check and a first calibration start with. */
function primaryId(): ProviderId {
  if (simForced()) return 'synthetic'
  const forced = params().get('estimator')
  return forced === 'webgazer' && realProviderIds().includes('webgazer') ? 'webgazer' : 'mediapipe'
}

function realProviderIds(): ProviderId[] {
  return availableProviders().filter((id) => id !== 'synthetic')
}

/** Estimators a calibration compares. */
function candidateIds(): ProviderId[] {
  if (simForced()) return ['synthetic']
  const forced = params().get('estimator')
  if (forced === 'mediapipe' || forced === 'webgazer') return [primaryId()]
  return realProviderIds()
}

/**
 * The contract only knows the two real estimators. Simulated sessions report
 * 'mediapipe', the estimator they stand in for, and are told apart by their
 * provenance ('simulado').
 */
export function contractEstimator(id: ProviderId): EstimatorId {
  return id === 'synthetic' ? 'mediapipe' : id
}

/** A hidden, playing <video> of the camera (or of the blank picture with `?sim=1`). */
async function openVideo(): Promise<HTMLVideoElement> {
  if (video && stream) return video
  opening ??= (async () => {
    const el = document.createElement('video')
    el.setAttribute('aria-hidden', 'true')
    // In the page, invisible: some browsers stop decoding a detached video.
    Object.assign(el.style, { position: 'fixed', left: '0', top: '0', width: '2px', height: '2px', opacity: '0', pointerEvents: 'none' })
    document.body.appendChild(el)
    try {
      if (simForced()) {
        const canvas = Object.assign(document.createElement('canvas'), { width: 320, height: 240 })
        const ctx = canvas.getContext('2d')
        const paint = () => {
          if (!ctx) return
          ctx.fillStyle = 'rgb(140,140,140)'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
        }
        paint()
        stream = canvas.captureStream(30)
        simTimer = setInterval(paint, SIM_FRAME_MS)
      } else {
        if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported', 'getUserMedia unavailable')
        stream = await openCamera()
      }
      await attachStream(el, stream)
      video = el
      return el
    } catch (err) {
      el.remove()
      closeStream()
      throw classify(err)
    }
  })().finally(() => {
    opening = null
  })
  return opening
}

function closeStream(): void {
  if (simTimer !== null) clearInterval(simTimer)
  simTimer = null
  if (stream) stopCamera(stream)
  stream = null
  if (video) {
    video.srcObject = null
    video.remove()
    video = null
  }
}

function startEstimator(id: ProviderId): Promise<RunningEstimator> {
  const running = estimators.get(id)
  if (running) return Promise.resolve(running)
  let pending = starting.get(id)
  if (!pending) {
    pending = (async () => {
      const el = await openVideo()
      const provider = createProvider(id)
      const est = new RunningEstimator(provider)
      try {
        await provider.start(el)
      } catch (err) {
        est.stop()
        throw new CameraError('other', err instanceof Error ? err.message : String(err))
      }
      // The camera may have been released while the model loaded.
      if (!video) {
        est.stop()
        throw new CameraError('other', 'camera released during start-up')
      }
      estimators.set(id, est)
      return est
    })().finally(() => starting.delete(id))
    starting.set(id, pending)
  }
  return pending
}

/**
 * Opens the camera and the session's estimator (no-op when running): the
 * calibrated one if there is one, else MediaPipe. Rejects with a CameraError.
 */
export async function startGaze(): Promise<Estimator> {
  startedAt ??= new Date().toISOString()
  const id = active ?? primaryId()
  const est = await startEstimator(id)
  active ??= id
  return est
}

/**
 * Starts the other estimators a calibration compares, in the background. One
 * that fails to start is simply left out (the session goes on without it).
 */
export function startCandidates(): void {
  for (const id of candidateIds()) startEstimator(id).catch((err: unknown) => console.warn(`[session] ${id} unavailable`, err))
}

/** Estimators running now, the session's own first. */
export function runningEstimators(): Estimator[] {
  const list = [...estimators.values()]
  return list.sort((a, b) => Number(b.id === active) - Number(a.id === active))
}

/** The estimator that feeds the screens: the calibrated one, else the first started. */
export function activeEstimator(): Estimator | null {
  return (active && estimators.get(active)) || null
}

/** Keeps `id` for the readings and stops the others (decision 0002). */
export function chooseEstimator(id: ProviderId): void {
  if (!estimators.has(id)) return
  active = id
  for (const [other, est] of estimators) {
    if (other === id) continue
    est.stop()
    estimators.delete(other)
  }
}

/** The camera stream, for a preview. Null when the camera is off or simulated. */
export function currentStream(): MediaStream | null {
  return simForced() ? null : stream
}

/** Mean picture brightness 0-255, measured at most twice a second and discarded. */
export function lightLevel(): number | null {
  if (!video) return null
  const now = performance.now()
  luma ??= { probe: new LumaProbe(), value: null, at: -Infinity }
  if (now - luma.at > 500) {
    luma.at = now
    try {
      luma.value = luma.probe.measure(video)
    } catch {
      luma.value = null
    }
  }
  return luma.value
}

/** True when the readings can use measured gaze now: an estimator running and calibrated. */
export function gazeReady(): boolean {
  const est = activeEstimator()
  return !!est && !!calibration && calibration.estimator === est.id && est.provider.isCalibrated()
}

export function currentCalibration(): GazeCalibration | null {
  return calibration
}

export function setCalibration(c: GazeCalibration | null): void {
  calibration = c
}

/** Records how a dot check ended. A failed one is kept too: the record has to be able to say so. */
export function setCheck(c: EstimatorCheck): void {
  check = c
}

export function currentCheck(): EstimatorCheck {
  return check
}

/** The screen width measured during onboarding, cm; null when it was not measured. */
export function setScreenWidthCm(cm: number | null): void {
  screenWidthCm = cm !== null && Number.isFinite(cm) && cm > 5 ? cm : null
}

/** Adds a finished reading to the session's record. */
export function noteReading(reading: ReadingRecord): void {
  readings.push(reading)
}

/**
 * The contract's record of the session: the dot check, the screen and the
 * readings. Without an argument, every reading made since the camera was
 * turned on, in the order they were read. Null in `screen` means a default
 * was used.
 */
export function sessionRecord(of: readonly ReadingRecord[] = readings): SessionRecord {
  return assembleSessionRecord({
    startedAt: startedAt ?? new Date().toISOString(),
    // Measured or given values only: an estimate would hide that it was guessed (contract.ts, SessionRecord.screen).
    screen: { widthCm: screenWidthCm, distanceCm: steadyDistanceCm() },
    check,
    readings: of,
  })
}

/**
 * The record of the session that was last released, kept so that it can still
 * be saved once the camera is off (the result screen comes after the release).
 * Null when no session with a dot check or a reading has been released yet.
 * It is replaced by the next session's; check its `startedAt` against the
 * assessment it is meant for.
 */
export function lastSessionRecord(): SessionRecord | null {
  return lastRecord
}

/** Turns the camera off, stops every estimator and forgets the calibration. Call when the assessment ends. */
export function releaseGaze(): void {
  // Only a session that did something is worth keeping; a second release of
  // the same session (or one at the start of the next) must not wipe it.
  if (readings.length > 0 || check !== NO_CHECK) lastRecord = sessionRecord()
  for (const est of estimators.values()) est.stop()
  estimators.clear()
  active = null
  calibration = null
  check = NO_CHECK
  startedAt = null
  readings = []
  // The next reader sits somewhere else.
  distanceReadings = []
  luma = null
  setTruthTarget(null)
  // An estimator still loading finds the video gone and stops itself.
  closeStream()
}

export function noteDistanceCm(cm: number | null): void {
  if (cm === null || !Number.isFinite(cm)) return
  distanceReadings.push(cm)
  if (distanceReadings.length > DISTANCE_WINDOW) distanceReadings.shift()
}

/** The median of the recent distance readings, or null before the first. */
function steadyDistanceCm(): number | null {
  if (distanceReadings.length === 0) return null
  const sorted = [...distanceReadings].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2
}

/**
 * The screen's physical width estimated from the platform and its size in CSS
 * px (./screenSize.ts), or null outside a browser. Approximate: within about 8%
 * on laptops, more on monitors or when the display scaling was changed.
 */
export function estimatedScreen(): ScreenSizeEstimate | null {
  if (typeof window === 'undefined' || !window.screen) return null
  return estimateScreenWidth(readScreen())
}

/**
 * Geometry for degrees. The physical screen width is not exposed by browsers:
 * it is `?screenCm=`, or the one measured during onboarding (setScreenWidthCm),
 * or else estimated from the platform and the screen's size in CSS px
 * (estimatedScreen), and only failing that assumed (ASSUMED_SCREEN in the gaze
 * package, a 13-14" laptop). The distance is the median of the ones estimated
 * from the face width in the environment check (noteDistanceCm), or `?distCm=`, or the assumed one.
 */
export function sessionGeometry(): ScreenGeometry {
  return screenGeometry({
    screenWidthPx: window.screen.width,
    screenWidthCm: screenWidthInUse().widthCm,
    distanceCm: urlNumber('distCm') ?? steadyDistanceCm(),
  })
}

/**
 * given      `?screenCm=` in the address
 * measured   measured during onboarding (setScreenWidthCm)
 * estimated  estimated from the platform and the screen's size in CSS px
 * assumed    none of these: ASSUMED_SCREEN of the gaze package is used
 */
export type ScreenWidthSource = 'given' | 'measured' | 'estimated' | 'assumed'

/** The screen width the degrees are computed with, and where it came from. Null width means the assumed one. */
export function screenWidthInUse(): { widthCm: number | null; source: ScreenWidthSource } {
  const given = urlNumber('screenCm')
  if (given !== null) return { widthCm: given, source: 'given' }
  if (screenWidthCm !== null) return { widthCm: screenWidthCm, source: 'measured' }
  const estimate = estimatedScreen()
  if (estimate) return { widthCm: estimate.widthCm, source: 'estimated' }
  return { widthCm: null, source: 'assumed' }
}

function urlNumber(key: string): number | null {
  const v = Number(params().get(key))
  return Number.isFinite(v) && v > 0 ? v : null
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', releaseGaze)
