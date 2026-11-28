import { describe, expect, it } from 'vitest'
import { nextStep, stepRuns } from './flow.tsx'

describe('which steps each sensor mode runs', () => {
  it('camera and voice run both readings', () => {
    expect(stepRuns('calibration', 'camera-voz')).toBe(true)
    expect(stepRuns('oralReading', 'camera-voz')).toBe(true)
    expect(stepRuns('silentReading', 'camera-voz')).toBe(true)
  })
  it('camera only calibrates and reads silently, with no reading aloud', () => {
    expect(stepRuns('calibration', 'camera')).toBe(true)
    expect(stepRuns('silentReading', 'camera')).toBe(true)
    expect(stepRuns('oralReading', 'camera')).toBe(false)
    expect(nextStep('calibration', 'camera')).toBe('silentReading')
  })
  it('voice only reads aloud, with no calibration or silent reading', () => {
    expect(stepRuns('calibration', 'voz')).toBe(false)
    expect(stepRuns('silentReading', 'voz')).toBe(false)
    expect(stepRuns('oralReading', 'voz')).toBe(true)
  })
})
