import { describe, expect, it } from 'vitest'
import { usesCamera, usesMic } from './sensors.ts'

describe('sensor modes', () => {
  it('camera and voice use both', () => {
    expect(usesCamera('camera-voz')).toBe(true)
    expect(usesMic('camera-voz')).toBe(true)
  })
  it('camera only leaves the microphone off, for noisy rooms', () => {
    expect(usesCamera('camera')).toBe(true)
    expect(usesMic('camera')).toBe(false)
  })
  it('voice only leaves the camera off', () => {
    expect(usesCamera('voz')).toBe(false)
    expect(usesMic('voz')).toBe(true)
  })
  it('touch only uses neither', () => {
    expect(usesCamera('toque')).toBe(false)
    expect(usesMic('toque')).toBe(false)
  })
})
