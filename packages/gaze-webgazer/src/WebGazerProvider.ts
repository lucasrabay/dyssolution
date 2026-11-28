// WebGazer (https://webgazer.cs.brown.edu, GPL-3.0-or-later) as a GazeProvider.
//
// WebGazer estimates gaze from the pixels of the two eye regions (two 10x6
// grey, histogram-equalised patches = 120 features) with a ridge regression.
//
// We do not call webgazer.begin(). begin() opens its own camera stream, draws
// its own preview, trains itself from mouse clicks and movement, saves to
// IndexedDB, applies a Kalman filter and loops on requestAnimationFrame. For a
// controlled comparison we instead use WebGazer's own building blocks,
// `tracker.TFFaceMesh` and `reg.RidgeReg`, exactly as its loop does, but driven
// by our frame clock:
//   - same <video> and same frame timestamps as the other provider;
//   - one prediction per camera frame, never a repeated frame;
//   - calibration only from addCalibrationPoint(), so nothing drifts while reading;
//   - no WebGazer UI, nothing persisted;
//   - Kalman filter off: the shared pipeline applies the same smoothing to all.
//
// This workspace is the only place that touches WebGazer, so that dropping it
// is one folder and one registration line (docs/decisions/0002).

import type { GazeSample } from '@dyssolution/gaze'
import {
  ASSET_BASE,
  getFrameClock,
  pickEvenly,
  ProviderBase,
  withRuntimeInit,
  type AppGazeProvider,
  type FaceBox,
  type FrameTick,
} from '@dyssolution/gaze/browser'
import { WEBGAZER } from './config.ts'
import type { WebGazerGlobal, WgEyes, WgRegression, WgTracker } from './webgazerTypes.ts'

const VENDOR = `${ASSET_BASE}vendor/webgazer`
const START_TIMEOUT_MS = 45000

let scriptLoading: Promise<WebGazerGlobal> | null = null

/** Load WebGazer's prebuilt bundle once, from our own origin. */
function loadWebGazer(): Promise<WebGazerGlobal> {
  if (window.webgazer) return Promise.resolve(window.webgazer)
  scriptLoading ??= new Promise<WebGazerGlobal>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `${VENDOR}/webgazer.js`
    script.async = true
    script.onload = () => {
      if (window.webgazer) resolve(window.webgazer)
      else reject(new Error('webgazer.js loaded but did not define window.webgazer'))
    }
    script.onerror = () => reject(new Error('could not load vendor/webgazer/webgazer.js (run "npm run prepare-assets" at the repository root)'))
    document.head.appendChild(script)
  })
  return scriptLoading
}

interface CalibrationGroup {
  x: number
  y: number
  eyes: WgEyes[]
}

export class WebGazerProvider extends ProviderBase implements AppGazeProvider {
  readonly id = 'webgazer' as const
  readonly name = 'webgazer'

  private video: HTMLVideoElement | null = null
  private unsubscribe: (() => void) | null = null
  private tracker: WgTracker | null = null
  private regression: WgRegression | null = null
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private busy = false
  private latest: { eyes: WgEyes; seq: number } | null = null
  private lastCalibrationSeq = -1
  private calibration: CalibrationGroup[] = []
  private calibrated = false
  private calibrationSamples = 0
  private onFirstFrame: (() => void) | null = null

  async start(video: HTMLVideoElement): Promise<void> {
    if (this.state === 'running' || this.state === 'loading') return
    this.state = 'loading'
    this.error = null
    try {
      const wg = await loadWebGazer()
      wg.params.faceMeshSolutionPath = `${VENDOR}/mediapipe/face_mesh`
      wg.params.applyKalmanFilter = false
      this.tracker = new wg.tracker.TFFaceMesh()
      this.regression = new wg.reg.RidgeReg()
      this.canvas = document.createElement('canvas')
      // Same context options WebGazer asks for, so both get the same context.
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })
      this.video = video

      // The first frame loads the face-mesh model, which can take a few
      // seconds. It runs inside the shared queue so that it never overlaps the
      // start-up of the other MediaPipe runtime (see runtimeInit.ts in the gaze package).
      await withRuntimeInit(async () => {
        const firstFrame = new Promise<void>((resolve) => {
          this.onFirstFrame = resolve
        })
        this.unsubscribe = getFrameClock(video).subscribe((tick) => void this.processFrame(tick))
        let timer = 0
        const timeout = new Promise<never>((_, reject) => {
          timer = window.setTimeout(() => reject(new Error('WebGazer did not process a frame in time')), START_TIMEOUT_MS)
        })
        await Promise.race([firstFrame, timeout]).finally(() => window.clearTimeout(timer))
      })
      if (this.error) throw new Error(this.error)
      this.state = 'running'
    } catch (err) {
      this.fail(err)
      throw err
    }
  }

  stop(): void {
    this.unsubscribe?.()
    this.unsubscribe = null
    this.video = null
    this.latest = null
    this.calibration = []
    this.state = 'idle'
  }

  private async processFrame(tick: FrameTick): Promise<void> {
    const { video, canvas, ctx, tracker, regression } = this
    if (!video || !canvas || !ctx || !tracker || !regression || video.videoWidth === 0) return
    if (this.busy) {
      this.framesDropped += 1
      return
    }
    this.busy = true
    const sample: GazeSample = { t: tick.t, x: null, y: null }
    let eyes: WgEyes | null = null
    try {
      if (!this.error) {
        // WebGazer cuts the eye patches out of this canvas, so it must hold
        // the frame at the video's own resolution.
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        eyes = (await tracker.getEyePatches(video, canvas, canvas.width, canvas.height)) || null
        const prediction = eyes ? regression.predict(eyes) : null
        if (prediction && Number.isFinite(prediction.x) && Number.isFinite(prediction.y)) {
          sample.x = prediction.x
          sample.y = prediction.y
        }
      }
    } catch (err) {
      // Keep emitting invalid samples so a session with two providers goes on.
      this.fail(err)
    } finally {
      this.busy = false
    }
    this.latest = eyes ? { eyes, seq: tick.seq } : null
    if (this.unsubscribe) this.emit(sample)
    this.onFirstFrame?.()
    this.onFirstFrame = null
  }

  /** Remember the eye patches of the latest frame as an example of looking at (x, y). */
  addCalibrationPoint(screenX: number, screenY: number): void {
    const latest = this.latest
    if (!latest || latest.seq === this.lastCalibrationSeq) return // no face, or frame already used
    this.lastCalibrationSeq = latest.seq
    const last = this.calibration[this.calibration.length - 1]
    if (last && last.x === screenX && last.y === screenY) last.eyes.push(latest.eyes)
    else this.calibration.push({ x: screenX, y: screenY, eyes: [latest.eyes] })
  }

  /**
   * Replace the regressor's data with the buffered calibration. WebGazer keeps
   * only its latest 50 examples, so each target contributes a few evenly
   * spaced frames rather than all of them (which would leave only the last
   * targets in the window).
   */
  fitCalibration(): void {
    const groups = this.calibration
    this.calibration = []
    if (!this.regression || groups.length === 0) return
    const perTarget = Math.max(
      1,
      Math.min(WEBGAZER.samplesPerTarget, Math.floor(WEBGAZER.dataWindow / groups.length)),
    )
    this.regression.init()
    this.calibrationSamples = 0
    for (const group of groups) {
      for (const eyes of pickEvenly(group.eyes, perTarget)) {
        this.regression.addData(eyes, [group.x, group.y], 'click')
        this.calibrationSamples += 1
      }
    }
    this.calibrated = true
  }

  getCalibrationSamples(): number {
    return this.calibrationSamples
  }

  isCalibrated(): boolean {
    return this.calibrated
  }

  getFaceBox(): FaceBox | null {
    const positions = this.latest ? this.tracker?.getPositions() : null
    const canvas = this.canvas
    if (!positions || positions.length === 0 || !canvas || canvas.width === 0) return null
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const [x, y] of positions) {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
    return {
      x: minX / canvas.width,
      y: minY / canvas.height,
      w: (maxX - minX) / canvas.width,
      h: (maxY - minY) / canvas.height,
    }
  }
}
