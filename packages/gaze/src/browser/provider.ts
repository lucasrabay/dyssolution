// What the app needs from a provider beyond the GazeProvider contract:
// a state to show, a face box for the setup checks, and frame counters.

import type { GazeSample } from '../types.ts'
import type { ProviderId } from './config.ts'

/** Estimator contract, so two estimators can be compared on the same session. */
export interface GazeProvider {
  name: string
  start(video: HTMLVideoElement): Promise<void>
  stop(): void
  /** Called while the user fixates a known target; pairs it with the latest frame. */
  addCalibrationPoint(screenX: number, screenY: number): void
  fitCalibration(): void
  onSample(cb: (s: GazeSample) => void): void
}

/** Face bounding box as fractions of the video frame (unmirrored). */
export interface FaceBox {
  x: number
  y: number
  w: number
  h: number
}

export type ProviderState = 'idle' | 'loading' | 'running' | 'error'

export interface ProviderStats {
  framesProcessed: number
  /** Camera frames skipped because the previous one was still being processed. */
  framesDropped: number
}

export interface AppGazeProvider extends GazeProvider {
  readonly id: ProviderId
  getState(): ProviderState
  getError(): string | null
  /** Face seen in the most recent frame, or null. */
  getFaceBox(): FaceBox | null
  isCalibrated(): boolean
  /** Number of examples the last fitCalibration() used. */
  getCalibrationSamples(): number
  getStats(): ProviderStats
}

/** Shared bookkeeping: sample listeners, state and counters. */
export class ProviderBase {
  protected state: ProviderState = 'idle'
  protected error: string | null = null
  protected framesProcessed = 0
  protected framesDropped = 0
  private readonly callbacks = new Set<(s: GazeSample) => void>()

  onSample(cb: (s: GazeSample) => void): void {
    this.callbacks.add(cb)
  }

  getState(): ProviderState {
    return this.state
  }

  getError(): string | null {
    return this.error
  }

  getStats(): ProviderStats {
    return { framesProcessed: this.framesProcessed, framesDropped: this.framesDropped }
  }

  protected emit(sample: GazeSample): void {
    this.framesProcessed += 1
    for (const cb of this.callbacks) cb(sample)
  }

  protected fail(err: unknown): void {
    this.state = 'error'
    this.error = err instanceof Error ? err.message : String(err)
    console.error(`[provider] ${this.error}`)
  }
}

/** `count` items spread evenly over the list (all of them if there are fewer). */
export function pickEvenly<T>(items: readonly T[], count: number): T[] {
  if (items.length <= count) return [...items]
  const out: T[] = []
  for (let i = 0; i < count; i++) out.push(items[Math.floor(((i + 0.5) * items.length) / count)])
  return out
}
