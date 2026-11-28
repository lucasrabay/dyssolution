import { describe, expect, it } from 'vitest'
import { detectFixationsIDT, type IdtParams, type TimedPoint } from './idt.ts'

const PARAMS: IdtParams = { dispersionPx: 67, minDurationMs: 100, maxGapMs: 100 }
const DT = 1000 / 30

/** `n` samples at a fixed position, one frame apart, starting at `t0`. */
function still(t0: number, n: number, x: number, y: number): TimedPoint[] {
  return Array.from({ length: n }, (_, i) => ({ t: t0 + i * DT, x, y }))
}

describe('detectFixationsIDT', () => {
  it('finds two fixations separated by a jump', () => {
    const points = [...still(0, 10, 100, 100), ...still(10 * DT, 10, 300, 110)]
    const fixations = detectFixationsIDT(points, PARAMS)
    expect(fixations).toHaveLength(2)
    expect(fixations[0]).toMatchObject({ index: 0, x: 100, y: 100, n: 10, line: null })
    expect(fixations[0].duration).toBeCloseTo(9 * DT, 6)
    expect(fixations[1]).toMatchObject({ index: 1, x: 300, y: 110, n: 10 })
    expect(fixations[1].tStart).toBeCloseTo(10 * DT, 6)
  })

  it('rejects a cluster shorter than the minimum duration', () => {
    // Three frames span 67 ms, less than 100 ms.
    expect(detectFixationsIDT(still(0, 3, 100, 100), PARAMS)).toHaveLength(0)
    // Four frames span exactly 100 ms.
    expect(detectFixationsIDT(still(0, 4, 100, 100), PARAMS)).toHaveLength(1)
  })

  it('does not join samples across a long gap', () => {
    const points = [...still(0, 6, 100, 100), ...still(6 * DT + 300, 6, 100, 100)]
    const fixations = detectFixationsIDT(points, PARAMS)
    expect(fixations).toHaveLength(2)
    expect(fixations[0].n).toBe(6)
    expect(fixations[1].n).toBe(6)
  })

  it('drops a short run stranded between two gaps', () => {
    const points = [...still(0, 6, 100, 100), ...still(600, 2, 100, 100), ...still(1200, 6, 100, 100)]
    expect(detectFixationsIDT(points, PARAMS)).toHaveLength(2)
  })

  it('measures dispersion as horizontal plus vertical range', () => {
    const zigzag = (step: number) =>
      Array.from({ length: 12 }, (_, i) => ({ t: i * DT, x: i % 2 ? step : 0, y: i % 2 ? step : 0 }))
    expect(detectFixationsIDT(zigzag(30), PARAMS)).toHaveLength(1) // 30 + 30 = 60 <= 67
    expect(detectFixationsIDT(zigzag(40), PARAMS)).toHaveLength(0) // 40 + 40 = 80 > 67
  })

  it('does not report a fixation during smooth fast movement', () => {
    const moving = Array.from({ length: 30 }, (_, i) => ({ t: i * DT, x: i * 40, y: 100 }))
    expect(detectFixationsIDT(moving, PARAMS)).toHaveLength(0)
  })

  it('ends a fixation at the first sample that breaks the dispersion limit', () => {
    const points = [...still(0, 8, 100, 100), { t: 8 * DT, x: 400, y: 100 }, ...still(9 * DT, 8, 100, 100)]
    const fixations = detectFixationsIDT(points, PARAMS)
    expect(fixations).toHaveLength(2)
    expect(fixations[0].tEnd).toBeCloseTo(7 * DT, 6)
    expect(fixations[1].tStart).toBeCloseTo(9 * DT, 6)
  })

  describe('head trim', () => {
    const TRIM: IdtParams = { ...PARAMS, maxHeadTrimMs: 70 }
    // One sample still 50 px short of the new position, then the eye is there.
    const settling = [{ t: 0, x: 50, y: 100 }, ...still(DT, 6, 100, 100)]

    it('drops a still-settling first sample instead of cutting the fixation short', () => {
      // 122 is close to the others but 72 px from the first sample.
      const points = [...settling, { t: 7 * DT, x: 122, y: 100 }, ...still(8 * DT, 4, 105, 100)]
      const textbook = detectFixationsIDT(points, PARAMS)
      expect(textbook).toHaveLength(2) // split where the first sample ran out of budget
      const trimmed = detectFixationsIDT(points, TRIM)
      expect(trimmed).toHaveLength(1)
      expect(trimmed[0].tStart).toBeCloseTo(DT, 6)
      expect(trimmed[0].tEnd).toBeCloseTo(11 * DT, 6)
      expect(trimmed[0].n).toBe(11)
    })

    it('still ends the fixation when the next sample is far away', () => {
      // 180 is the next saccade, not noise: nothing is trimmed.
      const points = [...settling, ...still(7 * DT, 6, 180, 100)]
      const fixations = detectFixationsIDT(points, TRIM)
      expect(fixations).toHaveLength(2)
      expect(fixations[0].tStart).toBe(0)
      expect(fixations[0].n).toBe(7)
    })

    it('trims no more than the configured time', () => {
      // Three settling samples (100 ms); only the first two (67 ms) may go.
      const slow = [
        { t: 0, x: 50, y: 100 },
        { t: DT, x: 52, y: 100 },
        { t: 2 * DT, x: 54, y: 100 },
        ...still(3 * DT, 6, 100, 100),
        { t: 9 * DT, x: 122, y: 100 },
        ...still(10 * DT, 4, 105, 100),
      ]
      const fixations = detectFixationsIDT(slow, TRIM)
      expect(fixations[0].tStart).toBe(0) // could not be rescued by trimming
      expect(fixations[0].tEnd).toBeCloseTo(8 * DT, 6)
    })

    it('falls back to the untrimmed window if the trimmed one stays too short', () => {
      // After trimming, [34, 133] spans 99 ms and the eye then leaves.
      const points = [
        { t: 0, x: 50, y: 100 },
        { t: 34, x: 100, y: 100 },
        { t: 67, x: 100, y: 100 },
        { t: 100, x: 100, y: 100 },
        { t: 133, x: 122, y: 100 },
        { t: 166, x: 400, y: 100 },
      ]
      const fixations = detectFixationsIDT(points, TRIM)
      expect(fixations).toHaveLength(1)
      expect(fixations[0]).toMatchObject({ tStart: 0, tEnd: 100, n: 4 })
    })
  })

  it('handles empty and tiny inputs', () => {
    expect(detectFixationsIDT([], PARAMS)).toEqual([])
    expect(detectFixationsIDT(still(0, 1, 5, 5), PARAMS)).toEqual([])
  })
})
