/// <reference lib="dom" />
// A gaze estimator behind one interface, so a second one (decision 0002) can
// be added beside MediaPipe without touching the screens. WebGazer is left
// out on purpose: it is GPL-3.0 and would go in its own workspace.
//
// Everything here runs in memory: frames come from the shared camera, become
// numbers (landmarks -> features -> screen position) and are dropped.

import type { EstimatorId } from '../contract.ts'
import type { GazeSample } from '../types.ts'
import { acquireCamera, cameraVideo, releaseCamera } from './camera.ts'
import { loadFaceLandmarker, type FaceLandmarker } from './faceLandmarker.ts'
import { observeFace, type FaceObservation } from './features.ts'
import { startFrameClock } from './frameClock.ts'
import { predictGaze, type GazeModel } from './gazeModel.ts'
import { RateMeter } from './online.ts'
import { meanLuma } from './quality.ts'

/** One processed camera frame. */
export interface FaceFrame {
  /** performance.now() timeline, ms. */
  t: number
  /** Null when no face was found. */
  face: FaceObservation | null
}

export interface GazeProvider {
  readonly id: EstimatorId
  /** Opens the camera and loads the estimator. Rejects with a CameraError when the camera fails. */
  start(): Promise<void>
  /** Stops processing and releases the camera. */
  stop(): void
  readonly running: boolean
  /** Raw frames (features), for the environment check and calibration. */
  onFrame(cb: (frame: FaceFrame) => void): () => void
  /** Gaze estimates in viewport CSS px; only while a model is set. */
  onSample(cb: (sample: GazeSample) => void): () => void
  setModel(model: GazeModel | null): void
  readonly model: GazeModel | null
  /** Frames per second with a usable face over the last 2 s. */
  effectiveHz(): number | null
  /** Frames per second processed, face or not. */
  frameHz(): number | null
  /** Mean picture brightness 0-255, sampled at most twice a second. */
  lightLevel(): number | null
}

export class MediaPipeGazeProvider implements GazeProvider {
  readonly id: EstimatorId = 'mediapipe'
  running = false
  model: GazeModel | null = null
  private landmarker: FaceLandmarker | null = null
  private video: HTMLVideoElement | null = null
  private stopClock: (() => void) | null = null
  private frameSubs = new Set<(frame: FaceFrame) => void>()
  private sampleSubs = new Set<(sample: GazeSample) => void>()
  private validRate = new RateMeter(2000)
  private frameRate = new RateMeter(2000)
  private lastTs = 0
  private luma: number | null = null
  private lumaAt = -Infinity
  private lumaCanvas: HTMLCanvasElement | null = null
  private starting: Promise<void> | null = null
  private holdsCamera = false

  start(): Promise<void> {
    if (this.running) return Promise.resolve()
    this.starting ??= this.doStart().finally(() => {
      this.starting = null
    })
    return this.starting
  }

  private async doStart(): Promise<void> {
    await acquireCamera()
    this.holdsCamera = true
    try {
      const [landmarker, video] = await Promise.all([loadFaceLandmarker(), cameraVideo()])
      this.landmarker = landmarker
      this.video = video
    } catch (err) {
      this.releaseCam()
      throw err
    }
    this.running = true
    this.validRate.reset()
    this.frameRate.reset()
    this.stopClock = startFrameClock(this.video, (now) => this.process(now))
  }

  stop(): void {
    this.stopClock?.()
    this.stopClock = null
    this.running = false
    this.releaseCam()
  }

  private releaseCam(): void {
    if (!this.holdsCamera) return
    this.holdsCamera = false
    releaseCamera()
  }

  onFrame(cb: (frame: FaceFrame) => void): () => void {
    this.frameSubs.add(cb)
    return () => this.frameSubs.delete(cb)
  }

  onSample(cb: (sample: GazeSample) => void): () => void {
    this.sampleSubs.add(cb)
    return () => this.sampleSubs.delete(cb)
  }

  setModel(model: GazeModel | null): void {
    this.model = model
  }

  effectiveHz(): number | null {
    return this.validRate.hz(performance.now())
  }

  frameHz(): number | null {
    return this.frameRate.hz(performance.now())
  }

  lightLevel(): number | null {
    return this.luma
  }

  private process(now: number): void {
    const video = this.video
    const landmarker = this.landmarker
    if (!video || !landmarker || video.videoWidth === 0) return
    // Nobody listening (between tasks): skip the work, keep the camera warm.
    if (this.frameSubs.size === 0 && this.sampleSubs.size === 0) return
    const ts = Math.max(now, this.lastTs + 1)
    this.lastTs = ts
    let face: FaceObservation | null = null
    try {
      const result = landmarker.detectForVideo(video, ts)
      const lm = result.faceLandmarks[0]
      if (lm) face = observeFace(lm, video.videoWidth / video.videoHeight, result.facialTransformationMatrixes?.[0]?.data ?? null)
    } catch {
      face = null
    }
    this.frameRate.push(now)
    if (face?.features) this.validRate.push(now)
    if (now - this.lumaAt > 500) {
      this.lumaAt = now
      this.luma = this.sampleLuma(video)
    }

    const frame: FaceFrame = { t: now, face }
    this.frameSubs.forEach((cb) => cb(frame))
    if (this.sampleSubs.size > 0 && this.model) {
      const p = face?.features ? predictGaze(this.model, face.features) : null
      const sample: GazeSample = p && Number.isFinite(p.x) && Number.isFinite(p.y)
        ? { t: now, x: p.x, y: p.y, confidence: 1 }
        : { t: now, x: null, y: null, confidence: 0 }
      this.sampleSubs.forEach((cb) => cb(sample))
    }
  }

  /** Brightness of a 32x24 thumbnail, computed and discarded at once. */
  private sampleLuma(video: HTMLVideoElement): number | null {
    try {
      this.lumaCanvas ??= Object.assign(document.createElement('canvas'), { width: 32, height: 24 })
      const ctx = this.lumaCanvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return null
      ctx.drawImage(video, 0, 0, 32, 24)
      const value = meanLuma(ctx.getImageData(0, 0, 32, 24).data)
      ctx.clearRect(0, 0, 32, 24)
      return value
    } catch {
      return null
    }
  }
}
