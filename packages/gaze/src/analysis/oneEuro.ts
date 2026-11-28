// One Euro filter (Casiez, Roussel & Vogel, CHI 2012).
//
// A low-pass filter whose cutoff rises with the signal's speed: strong
// smoothing while the eye is still (less jitter), weak smoothing while it
// moves (less lag). Timestamps are taken from the samples, so it tolerates
// the irregular frame intervals of a webcam.

export interface OneEuroParams {
  /** Cutoff (Hz) when the signal is not moving. Lower = smoother, more lag. */
  minCutoff: number
  /** Cutoff increase per unit of speed (Hz per px/s). Higher = less lag on saccades. */
  beta: number
  /** Cutoff (Hz) of the low-pass applied to the speed estimate. */
  dCutoff: number
}

function smoothingFactor(cutoffHz: number, dtSeconds: number): number {
  const tau = 1 / (2 * Math.PI * cutoffHz)
  return 1 / (1 + tau / dtSeconds)
}

export class OneEuroFilter {
  private readonly params: OneEuroParams
  private initialised = false
  private prevRaw = 0
  private prevT = 0
  private value = 0
  private speed = 0

  constructor(params: OneEuroParams) {
    this.params = params
  }

  reset(): void {
    this.initialised = false
    this.speed = 0
  }

  /** Filter one value observed at `tMs`. Returns the smoothed value. */
  filter(raw: number, tMs: number): number {
    if (!this.initialised) {
      this.initialised = true
      this.prevRaw = raw
      this.prevT = tMs
      this.value = raw
      this.speed = 0
      return raw
    }
    const dt = (tMs - this.prevT) / 1000
    // A repeated or out-of-order timestamp carries no new information.
    if (dt <= 0) return this.value

    const rawSpeed = (raw - this.prevRaw) / dt
    this.speed += smoothingFactor(this.params.dCutoff, dt) * (rawSpeed - this.speed)
    const cutoff = this.params.minCutoff + this.params.beta * Math.abs(this.speed)
    this.value += smoothingFactor(cutoff, dt) * (raw - this.value)

    this.prevRaw = raw
    this.prevT = tMs
    return this.value
  }
}
