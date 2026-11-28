import { describe, expect, it } from 'vitest'
import { StallDetector } from './frameClock.ts'

/** Runs the detector's periodic check from `from` to `to`, with frames arriving at `frameAt(t)`. */
function run(detector: StallDetector, from: number, to: number, lastFrameAt: (t: number) => number, canReceive = true): boolean {
  for (let t = from; t <= to; t += 500) {
    if (detector.check(t, lastFrameAt(t), canReceive)) return true
  }
  return false
}

describe('StallDetector', () => {
  it('stays quiet while frames keep arriving', () => {
    const detector = new StallDetector(500, 1500)
    detector.reset(0)
    expect(run(detector, 500, 60_000, (t) => t - 33)).toBe(false)
  })

  it('reports a stall when the page is responsive and no frame arrives', () => {
    const detector = new StallDetector(500, 1500)
    detector.reset(0)
    expect(detector.check(500, 0, true)).toBe(false)
    expect(detector.check(1000, 0, true)).toBe(false)
    expect(detector.check(1500, 0, true)).toBe(false)
    expect(detector.check(2000, 0, true)).toBe(true)
  })

  it('does not mistake a blocked main thread for a stall', () => {
    const detector = new StallDetector(500, 1500)
    detector.reset(0)
    expect(run(detector, 500, 1000, (t) => t - 33)).toBe(false)
    // Model start-up: nothing runs for 4.8 s, then the check fires before the next frame callback.
    expect(detector.check(5800, 967, true)).toBe(false)
    // Frames resume straight after.
    expect(run(detector, 6300, 20_000, (t) => t - 33)).toBe(false)
  })

  it('still reports a stall that continues after the block', () => {
    const detector = new StallDetector(500, 1500)
    detector.reset(0)
    expect(detector.check(5800, 0, true)).toBe(false)
    expect(detector.check(6300, 0, true)).toBe(false)
    expect(detector.check(6800, 0, true)).toBe(false)
    expect(detector.check(7300, 0, true)).toBe(false)
    expect(detector.check(7800, 0, true)).toBe(true)
  })

  it('does not count time while the video is paused or the tab is hidden', () => {
    const detector = new StallDetector(500, 1500)
    detector.reset(0)
    expect(run(detector, 500, 30_000, () => 0, false)).toBe(false)
    // Visible again: a frame is given the full allowance before a stall is declared.
    expect(detector.check(30_500, 0, true)).toBe(false)
    expect(detector.check(31_000, 0, true)).toBe(false)
    expect(detector.check(31_500, 0, true)).toBe(false)
    expect(detector.check(32_000, 0, true)).toBe(true)
  })
})
