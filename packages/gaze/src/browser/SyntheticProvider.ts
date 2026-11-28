// Test-mode provider (only offered with ?test=1). It simulates an eye that
// follows the on-screen stimulus with a reaction delay, measurement noise and
// blinks, and maps it to the screen through the same ridge calibration path a
// real provider uses.
//
// It exists because Chrome's fake camera shows no face: without it the e2e run
// and the screenshots could not exercise fixation detection, metrics or the
// verdict with meaningful numbers. It says nothing about real webcam accuracy.

import { fitRidge, predictRidge, type RidgeModel } from '../analysis/ridge.ts'
import { gaussian, mulberry32 } from '../analysis/synthetic.ts'
import { SYNTHETIC } from './config.ts'
import type { GazeSample, Point } from '../types.ts'
import { getFrameClock, type FrameTick } from './frameClock.ts'
import { ProviderBase, type AppGazeProvider, type FaceBox } from './provider.ts'
import { truthAt } from './truth.ts'

/** Stand-in for image features: an arbitrary linear function of the gaze point. */
function features(p: Point): number[] {
  return [p.x / 1000, p.y / 1000, (p.x + p.y) / 2000, (p.x - 2 * p.y) / 3000]
}

export class SyntheticProvider extends ProviderBase implements AppGazeProvider {
  readonly id = 'synthetic' as const
  readonly name = 'synthetic'

  private unsubscribe: (() => void) | null = null
  private readonly rng = mulberry32(SYNTHETIC.seed)
  private eye: Point = { x: 0, y: 0 }
  private nextBlinkAt = 0
  private blinkUntil = 0
  private latest: { features: number[]; seq: number } | null = null
  private lastCalibrationSeq = -1
  private calibrationX: number[][] = []
  private calibrationY: number[][] = []
  private model: RidgeModel | null = null
  private calibrationSamples = 0

  async start(video: HTMLVideoElement): Promise<void> {
    if (this.state === 'running') return
    this.eye = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    this.nextBlinkAt = performance.now() + SYNTHETIC.blinkEveryMs
    this.unsubscribe = getFrameClock(video).subscribe((tick) => this.processFrame(tick))
    this.state = 'running'
  }

  stop(): void {
    this.unsubscribe?.()
    this.unsubscribe = null
    this.state = 'idle'
  }

  private processFrame(tick: FrameTick): void {
    // The eye lands on a target one reaction time after it appears, and stays
    // where it was when there is nothing to look at.
    const target = truthAt(tick.t - SYNTHETIC.latencyMs)
    if (target) this.eye = target

    if (tick.t >= this.nextBlinkAt) {
      this.blinkUntil = tick.t + SYNTHETIC.blinkMs
      this.nextBlinkAt = tick.t + SYNTHETIC.blinkEveryMs * (0.7 + 0.6 * this.rng())
    }
    const sample: GazeSample = { t: tick.t, x: null, y: null }
    if (tick.t < this.blinkUntil) {
      this.latest = null
    } else {
      const observed = {
        x: this.eye.x + SYNTHETIC.noisePx * gaussian(this.rng),
        y: this.eye.y + SYNTHETIC.noisePx * gaussian(this.rng),
      }
      const f = features(observed)
      this.latest = { features: f, seq: tick.seq }
      if (this.model) {
        const [x, y] = predictRidge(this.model, f)
        sample.x = x
        sample.y = y
      }
    }
    this.emit(sample)
  }

  addCalibrationPoint(screenX: number, screenY: number): void {
    const latest = this.latest
    if (!latest || latest.seq === this.lastCalibrationSeq) return
    this.lastCalibrationSeq = latest.seq
    this.calibrationX.push(latest.features)
    this.calibrationY.push([screenX, screenY])
  }

  fitCalibration(): void {
    const model = fitRidge(this.calibrationX, this.calibrationY, 1e-6)
    this.calibrationSamples = this.calibrationX.length
    this.calibrationX = []
    this.calibrationY = []
    if (model) this.model = model
  }

  isCalibrated(): boolean {
    return this.model !== null
  }

  getCalibrationSamples(): number {
    return this.calibrationSamples
  }

  /** A centred face at a comfortable distance, so the setup checks pass. */
  getFaceBox(): FaceBox | null {
    return { x: 0.39, y: 0.24, w: 0.22, h: 0.42 }
  }
}
