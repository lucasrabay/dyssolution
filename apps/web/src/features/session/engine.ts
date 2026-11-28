// The page's one gaze estimator and the calibration it carries from the
// calibration step to the readings. Everything here lives in memory for the
// length of the page: no frames, samples or models are stored or sent.

import type { ScreenGeometry } from '@dyssolution/gaze'
import { MediaPipeGazeProvider, screenGeometry, type GazeModel, type GazeProvider } from '@dyssolution/gaze/browser'

export interface GazeCalibration {
  model: GazeModel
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

let provider: MediaPipeGazeProvider | null = null
let calibration: GazeCalibration | null = null
let distanceCm: number | null = null

function params(): URLSearchParams {
  return new URLSearchParams(location.search)
}

/** `?sim=1`: every gaze step plays simulated gaze, labelled 'simulado'. */
export function simForced(): boolean {
  return params().get('sim') === '1'
}

export function gazeProvider(): GazeProvider {
  provider ??= new MediaPipeGazeProvider()
  return provider
}

/** Opens the camera and the estimator (no-op when running). Rejects with a CameraError. */
export async function startGaze(): Promise<GazeProvider> {
  const p = gazeProvider()
  await p.start()
  return p
}

/** True when real gaze can be measured now: estimator running and calibrated. */
export function gazeReady(): boolean {
  return !simForced() && !!provider?.running && !!calibration && !!provider.model
}

export function currentCalibration(): GazeCalibration | null {
  return calibration
}

export function setCalibration(c: GazeCalibration | null): void {
  calibration = c
  provider?.setModel(c?.model ?? null)
}

/** Turns the camera off and forgets the calibration. Call when the assessment ends. */
export function releaseGaze(): void {
  provider?.stop()
  setCalibration(null)
}

export function noteDistanceCm(cm: number | null): void {
  if (cm !== null && Number.isFinite(cm)) distanceCm = cm
}

/**
 * Geometry for degrees. The physical screen width is not exposed by browsers,
 * so it is assumed (DEFAULT_SCREEN_WIDTH_CM, a 13-14" laptop) unless the URL
 * gives `?screenCm=`; the distance is the one estimated from the iris spacing
 * in the environment check, or `?distCm=`, or 60 cm.
 */
export function sessionGeometry(): ScreenGeometry {
  const q = params()
  const num = (k: string) => {
    const v = Number(q.get(k))
    return Number.isFinite(v) && v > 0 ? v : null
  }
  return screenGeometry({
    screenWidthPx: window.screen.width,
    screenWidthCm: num('screenCm'),
    distanceCm: num('distCm') ?? distanceCm,
  })
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', releaseGaze)
