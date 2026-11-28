import { describe, expect, it } from 'vitest'
import { DEFAULT_PIPELINE } from '../config.ts'
import { OneEuroFilter } from './oneEuro.ts'
import { sampleSd } from './stats.ts'
import { gaussian, mulberry32 } from './synthetic.ts'

const PARAMS = DEFAULT_PIPELINE.oneEuro
const DT = 1000 / 30

describe('OneEuroFilter', () => {
  it('returns the first value unchanged and leaves a constant signal alone', () => {
    const f = new OneEuroFilter(PARAMS)
    expect(f.filter(123, 0)).toBe(123)
    for (let i = 1; i < 30; i++) expect(f.filter(123, i * DT)).toBeCloseTo(123, 10)
  })

  it('reduces the jitter of a stationary noisy signal', () => {
    const rng = mulberry32(1)
    const f = new OneEuroFilter(PARAMS)
    const raw: number[] = []
    const smooth: number[] = []
    for (let i = 0; i < 600; i++) {
      const v = 500 + 8 * gaussian(rng)
      raw.push(v)
      smooth.push(f.filter(v, i * DT))
    }
    const ratio = (sampleSd(smooth.slice(30)) as number) / (sampleSd(raw.slice(30)) as number)
    expect(ratio).toBeLessThan(0.65)
  })

  it('follows a saccade-sized step within about 100 ms', () => {
    const f = new OneEuroFilter(PARAMS)
    for (let i = 0; i < 15; i++) f.filter(200, i * DT)
    let out = 0
    for (let i = 15; i < 18; i++) out = f.filter(500, i * DT) // three frames after a 300 px step
    expect(out).toBeGreaterThan(200 + 0.9 * 300)
    expect(out).toBeLessThanOrEqual(500)
  })

  it('lags less with a larger beta', () => {
    const slow = new OneEuroFilter({ ...PARAMS, beta: 0 })
    const fast = new OneEuroFilter({ ...PARAMS, beta: 0.05 })
    for (let i = 0; i < 10; i++) {
      slow.filter(0, i * DT)
      fast.filter(0, i * DT)
    }
    expect(fast.filter(100, 10 * DT)).toBeGreaterThan(slow.filter(100, 10 * DT))
  })

  it('uses the real time step, so the frame rate does not change the result much', () => {
    // The same 1 Hz sine sampled at 30 Hz and 60 Hz should be smoothed alike.
    const amplitudeAt = (hz: number) => {
      const f = new OneEuroFilter({ ...PARAMS, beta: 0 })
      let peak = 0
      for (let i = 0; i < hz * 4; i++) {
        const t = (i * 1000) / hz
        const out = f.filter(100 * Math.sin((2 * Math.PI * t) / 1000), t)
        if (t > 2000) peak = Math.max(peak, Math.abs(out))
      }
      return peak
    }
    expect(Math.abs(amplitudeAt(30) - amplitudeAt(60))).toBeLessThan(6)
  })

  it('ignores repeated timestamps and starts over after reset', () => {
    const f = new OneEuroFilter(PARAMS)
    f.filter(10, 0)
    const a = f.filter(20, DT)
    expect(f.filter(999, DT)).toBe(a) // same timestamp: no update, no NaN
    f.reset()
    expect(f.filter(700, 5000)).toBe(700)
  })
})
