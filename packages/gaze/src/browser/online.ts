// Live estimates for the observer view and for spotting a session that has
// stopped measuring. Pure: no DOM. The final measures always come from
// analyzeRecording on the whole recording; these only follow it in real time.

import { OneEuroFilter, type OneEuroParams } from '../analysis/oneEuro.ts'
import { FIRST_SWEEP_PROGRESS } from '../analysis/sweeps.ts'

export interface OnlineSweepParams {
  /** Leftward movement that counts as a return sweep, px. */
  minDropPx: number
  /** The movement must complete within this time. */
  windowMs: number
  minIntervalMs: number
  startGraceMs: number
  lineCount: number
  oneEuro: OneEuroParams
}

/** Causal median filter width, in samples (the offline detector uses a centred one of 5). */
const MEDIAN_SAMPLES = 5

/**
 * Counts return sweeps as the samples arrive, the same rule as
 * detectReturnSweeps in a causal form: a drop of at least `minDropPx` from the
 * highest x of the last `windowMs`, the first one only once the gaze has
 * moved right along line 1 (FIRST_SWEEP_PROGRESS). The line is the number of sweeps so far;
 * past the last line it is null (the eyes have left the text).
 */
export class OnlineSweepCounter {
  readonly params: OnlineSweepParams
  private fx: OneEuroFilter
  private recentX: number[] = []
  /** `lowest`: the leftmost x up to that sample, from the first one. */
  private window: { t: number; x: number; lowest: number }[] = []
  private lowest = Infinity
  private t0: number | null = null
  private lastSweepT = -Infinity
  private lastT = -Infinity
  sweeps = 0

  constructor(params: OnlineSweepParams) {
    this.params = params
    this.fx = new OneEuroFilter(params.oneEuro)
  }

  /** Feed one valid sample; returns the current line estimate. */
  push(t: number, x: number): number | null {
    const p = this.params
    if (this.t0 === null) this.t0 = t
    if (t - this.lastT > 150) this.fx.reset()
    this.lastT = t
    const xs = this.fx.filter(x, t)
    this.recentX.push(xs)
    if (this.recentX.length > MEDIAN_SAMPLES) this.recentX.shift()
    const sorted = [...this.recentX].sort((a, b) => a - b)
    const xm = sorted[Math.floor(sorted.length / 2)]

    this.lowest = Math.min(this.lowest, xm)
    this.window.push({ t, x: xm, lowest: this.lowest })
    while (this.window.length > 0 && t - this.window[0].t > p.windowMs) this.window.shift()
    let high = this.window[0]
    for (const s of this.window) if (s.x >= high.x) high = s
    if (
      p.minDropPx > 0 &&
      high.x - xm >= p.minDropPx &&
      high.t - this.t0 >= p.startGraceMs &&
      high.t - this.lastSweepT >= p.minIntervalMs &&
      (this.sweeps > 0 || high.x - high.lowest >= FIRST_SWEEP_PROGRESS * p.minDropPx)
    ) {
      this.sweeps += 1
      this.lastSweepT = high.t
      this.window = [{ t, x: xm, lowest: this.lowest }]
    }
    return this.line()
  }

  line(): number | null {
    return this.sweeps < this.params.lineCount ? this.sweeps : null
  }
}

/** Achieved rate of events over a sliding window. */
export class RateMeter {
  readonly windowMs: number
  private times: number[] = []

  constructor(windowMs = 2000) {
    this.windowMs = windowMs
  }

  push(t: number): void {
    this.times.push(t)
    this.trim(t)
  }

  /** Events per second over the window ending at `now` (default: the last event). */
  hz(now?: number): number | null {
    const end = now ?? this.times[this.times.length - 1]
    if (end === undefined) return null
    this.trim(end)
    if (this.times.length < 2) return this.times.length === 0 ? 0 : null
    const span = Math.max(end - this.times[0], 1)
    // With `now` past the last event, idle time lowers the rate.
    return ((this.times.length - 1) * 1000) / span
  }

  reset(): void {
    this.times = []
  }

  private trim(now: number): void {
    while (this.times.length > 0 && now - this.times[0] > this.windowMs) this.times.shift()
  }
}

export type WatchdogReason = 'no-face' | 'low-rate'

export interface WatchdogParams {
  /** No valid estimate for this long: the face is gone. */
  maxGapMs: number
  /** Valid estimates per second below this, over `windowMs`. */
  minHz: number
  windowMs: number
  /** Nothing is judged during the first ms (the tracker is warming up). */
  graceMs: number
}

export const DEFAULT_WATCHDOG: WatchdogParams = { maxGapMs: 4000, minHz: 8, windowMs: 4000, graceMs: 3000 }

/** Says when a running session has stopped producing usable gaze. */
export class GazeWatchdog {
  readonly params: WatchdogParams
  private start: number | null = null
  private lastValid: number | null = null
  private valid: RateMeter

  constructor(params: WatchdogParams = DEFAULT_WATCHDOG) {
    this.params = params
    this.valid = new RateMeter(params.windowMs)
  }

  push(t: number, valid: boolean): void {
    if (this.start === null) this.start = t
    if (valid) {
      this.lastValid = t
      this.valid.push(t)
    }
  }

  check(now: number): WatchdogReason | null {
    if (this.start === null || now - this.start < this.params.graceMs) return null
    const since = this.lastValid ?? this.start
    if (now - since > this.params.maxGapMs) return 'no-face'
    if (now - this.start >= this.params.windowMs) {
      const hz = this.valid.hz(now)
      if (hz !== null && hz < this.params.minHz) return 'low-rate'
    }
    return null
  }
}
