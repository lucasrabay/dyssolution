// MediaPipe FaceLandmarker (Apache-2.0) as a GazeProvider.
//
// Each camera frame gives 478 face landmarks (including both irises) and a
// head-pose matrix. mediapipeFeatures.ts reduces them to 12 numbers, and a
// ridge regression fitted on the calibration points maps those to the screen.
//
// The wasm runtime and the model are served from the web app's own origin
// (apps/web/public/vendor/tasks-vision and apps/web/public/models, see
// scripts/prepare-assets.mjs), so nothing is fetched from the network.

import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import { fitRidge, predictRidge, type RidgeModel } from '../analysis/ridge.ts'
import { median } from '../analysis/stats.ts'
import type { GazeSample } from '../types.ts'
import { ASSET_BASE } from './assets.ts'
import { MEDIAPIPE } from './config.ts'
import { getFrameClock, type FrameTick } from './frameClock.ts'
import { extractFeatures, faceBoxFromLandmarks, type Landmark } from './mediapipeFeatures.ts'
import { ProviderBase, type AppGazeProvider, type FaceBox } from './provider.ts'
import { withRuntimeInit } from './runtimeInit.ts'

const WASM_PATH = `${ASSET_BASE}vendor/tasks-vision/wasm`
const MODEL_PATH = `${ASSET_BASE}models/face_landmarker.task`

type Delegate = 'GPU' | 'CPU'

/**
 * True when WebGL is drawn by a software renderer (virtual machines, remote
 * desktops, headless browsers). There the model's GPU path is several times
 * slower than its CPU path, so the CPU delegate is the better choice.
 */
function webglIsSoftware(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return true
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|llvmpipe|software|basic render/i.test(renderer)
  } catch {
    return true
  }
}

async function createLandmarker(delegate: Delegate): Promise<FaceLandmarker> {
  // Loaded on demand so the library is only downloaded when this provider is used.
  const vision = await import('@mediapipe/tasks-vision')
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_PATH)
  return vision.FaceLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_PATH, delegate },
    runningMode: 'VIDEO',
    numFaces: 1,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: true,
  })
}

export class MediaPipeProvider extends ProviderBase implements AppGazeProvider {
  readonly id = 'mediapipe' as const
  readonly name = 'mediapipe'

  private video: HTMLVideoElement | null = null
  private unsubscribe: (() => void) | null = null
  private landmarker: FaceLandmarker | null = null
  private delegate: Delegate = 'GPU'
  private switchingDelegate = false
  private lastTimestamp = -1
  private lastLandmarks: Landmark[] | null = null
  private latest: { vector: number[]; openness: number; seq: number } | null = null
  private lastCalibrationSeq = -1
  private calibrationX: number[][] = []
  private calibrationY: number[][] = []
  private calibrationOpenness: number[] = []
  private calibrationSamples = 0
  private model: RidgeModel | null = null
  /** Typical openness of this person's eyes, learned during calibration. */
  private referenceOpenness: number | null = null

  async start(video: HTMLVideoElement): Promise<void> {
    if (this.state === 'running' || this.state === 'loading') return
    this.state = 'loading'
    this.error = null
    try {
      // Inside the shared queue: must not overlap WebGazer's start-up (see runtimeInit.ts).
      await withRuntimeInit(async () => {
        this.delegate = MEDIAPIPE.delegate === 'GPU' && webglIsSoftware() ? 'CPU' : MEDIAPIPE.delegate
        try {
          this.landmarker = await createLandmarker(this.delegate)
        } catch (gpuError) {
          if (this.delegate === 'CPU') throw gpuError
          console.warn('[mediapipe] GPU delegate unavailable, using CPU', gpuError)
          this.delegate = 'CPU'
          this.landmarker = await createLandmarker('CPU')
        }
      })
      this.video = video
      this.unsubscribe = getFrameClock(video).subscribe((tick) => this.processFrame(tick))
      this.state = 'running'
    } catch (err) {
      this.fail(err)
      throw err
    }
  }

  stop(): void {
    this.unsubscribe?.()
    this.unsubscribe = null
    this.landmarker?.close()
    this.landmarker = null
    this.video = null
    this.latest = null
    this.lastLandmarks = null
    this.calibrationX = []
    this.calibrationY = []
    this.calibrationOpenness = []
    this.state = 'idle'
  }

  private processFrame(tick: FrameTick): void {
    const video = this.video
    if (!video || video.videoWidth === 0) return
    const sample: GazeSample = { t: tick.t, x: null, y: null }
    this.latest = null
    this.lastLandmarks = null

    if (this.landmarker && !this.error && !this.switchingDelegate) {
      try {
        // MediaPipe requires strictly increasing timestamps.
        const timestamp = Math.max(tick.t, this.lastTimestamp + 1)
        this.lastTimestamp = timestamp
        const result = this.landmarker.detectForVideo(video, timestamp)
        const landmarks = result.faceLandmarks[0]
        if (landmarks) {
          this.lastLandmarks = landmarks
          const matrix = result.facialTransformationMatrixes?.[0]?.data ?? null
          const features = extractFeatures(landmarks, matrix, video.videoWidth, video.videoHeight, MEDIAPIPE.featureSet)
          if (features && !this.isBlink(features.openness)) {
            this.latest = { vector: features.vector, openness: features.openness, seq: tick.seq }
            sample.confidence = this.referenceOpenness
              ? Math.min(1, features.openness / this.referenceOpenness)
              : 1
            if (this.model) {
              const [x, y] = predictRidge(this.model, features.vector)
              if (Number.isFinite(x) && Number.isFinite(y)) {
                sample.x = x
                sample.y = y
              }
            }
          } else {
            sample.confidence = 0 // eyes closed or closing
          }
        }
      } catch (err) {
        if (this.delegate === 'GPU') void this.fallBackToCpu(err)
        else this.fail(err)
      }
    }
    this.emit(sample)
  }

  /** A GPU failure at inference time gets one retry on the CPU. */
  private async fallBackToCpu(cause: unknown): Promise<void> {
    if (this.switchingDelegate) return
    this.switchingDelegate = true
    console.warn('[mediapipe] GPU inference failed, switching to CPU', cause)
    try {
      this.landmarker?.close()
      this.delegate = 'CPU'
      this.landmarker = await withRuntimeInit(() => createLandmarker('CPU'))
    } catch (err) {
      this.fail(err)
    } finally {
      this.switchingDelegate = false
    }
  }

  /** Lids much closer than this person's normal: the iris is hidden, the estimate is junk. */
  private isBlink(openness: number): boolean {
    const threshold = this.referenceOpenness
      ? MEDIAPIPE.blinkOpennessRatio * this.referenceOpenness
      : MEDIAPIPE.blinkOpennessAbs
    return openness < threshold
  }

  addCalibrationPoint(screenX: number, screenY: number): void {
    const latest = this.latest
    if (!latest || latest.seq === this.lastCalibrationSeq) return // no open eyes, or frame already used
    this.lastCalibrationSeq = latest.seq
    this.calibrationX.push(latest.vector)
    this.calibrationY.push([screenX, screenY])
    this.calibrationOpenness.push(latest.openness)
  }

  fitCalibration(): void {
    const model = fitRidge(this.calibrationX, this.calibrationY, MEDIAPIPE.lambda)
    if (model) {
      this.model = model
      this.referenceOpenness = median(this.calibrationOpenness)
      this.calibrationSamples = this.calibrationX.length
    } else {
      this.calibrationSamples = 0
    }
    this.calibrationX = []
    this.calibrationY = []
    this.calibrationOpenness = []
  }

  isCalibrated(): boolean {
    return this.model !== null
  }

  getCalibrationSamples(): number {
    return this.calibrationSamples
  }

  getFaceBox(): FaceBox | null {
    return this.lastLandmarks ? faceBoxFromLandmarks(this.lastLandmarks) : null
  }

  /** Which delegate ended up running the model. */
  getDelegate(): Delegate {
    return this.delegate
  }
}
