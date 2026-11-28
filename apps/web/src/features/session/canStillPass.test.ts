import type { ValidationResult } from '@dyssolution/gaze'
import { describe, expect, it } from 'vitest'
import { canStillPass } from './CalibrationFlow.tsx'

const v = (accuracyDeg: number | null, pointsUsed: number): ValidationResult => ({
  points: [],
  pointsUsed,
  accuracyDeg,
  accuracyPx: null,
  accuracyXDeg: null,
  accuracyYDeg: null,
  precisionRmsDeg: null,
  validPct: null,
})

describe('canStillPass (limit 4°, at least 4 usable dots of 5)', () => {
  it('keeps a round that could still come under the limit', () => {
    expect(canStillPass(v(6, 2), 3)).toBe(true) // 12° so far, 20° allowed over 5
    expect(canStillPass(v(5, 4), 1)).toBe(true) // 20° over 5: exactly the limit
  })
  it('stops a round that can no longer pass', () => {
    expect(canStillPass(v(11, 2), 3)).toBe(false) // 22° so far, more than 20°
    expect(canStillPass(v(null, 0), 3)).toBe(false) // two dots unusable: at most 3 of 5
  })
})
