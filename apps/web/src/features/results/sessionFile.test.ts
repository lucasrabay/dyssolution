import { CONTRACT_VERSION, type SessionRecord } from '@dyssolution/gaze'
import { describe, expect, it } from 'vitest'
import type { AssessmentRecord } from '../assessment/types.ts'
import { DEMO_RECORD } from './demo.ts'
import {
  buildSessionFile,
  canSave,
  isSimulated,
  SESSION_FILE_FORMAT,
  sessionFileName,
  shouldAutoSave,
  type DeviceInfo,
} from './sessionFile.ts'

const DEVICE: DeviceInfo = {
  userAgent: 'test',
  screenPx: { width: 1920, height: 1080 },
  viewportPx: { width: 1920, height: 980 },
  devicePixelRatio: 1,
  fullscreen: false,
  hardwareConcurrency: 8,
  deviceMemoryGb: null,
  webglRenderer: null,
}

/** A real assessment: the demo's shape with the steps marked as measured. */
const REAL: AssessmentRecord = {
  ...DEMO_RECORD,
  startedAt: '2026-11-28T14:05:09.120Z',
  modules: Object.fromEntries(Object.entries(DEMO_RECORD.modules).map(([k, m]) => [k, { ...m, provenance: 'real' }])) as AssessmentRecord['modules'],
}

const session = (startedAt: string): SessionRecord => ({
  contractVersion: CONTRACT_VERSION,
  startedAt,
  screen: { widthCm: null, distanceCm: 58 },
  check: { estimator: 'mediapipe', correctLinePct: 96, passed: true },
  readings: [],
})

describe('buildSessionFile', () => {
  const now = new Date('2026-11-28T14:20:00.000Z')

  it('holds the assessment, the session record and the device, and can be written as JSON', () => {
    const s = session('2026-11-28T14:05:40.000Z')
    const file = buildSessionFile(REAL, s, DEVICE, now)
    expect(file.format).toBe(SESSION_FILE_FORMAT)
    expect(file.savedAt).toBe('2026-11-28T14:20:00.000Z')
    expect(file.app).toEqual({ commit: 'unknown', contractVersion: CONTRACT_VERSION })
    expect(file.session).toEqual(s)
    expect(file.assessment).toBe(REAL)
    expect(file.device).toEqual(DEVICE)
    expect(file.assumedScreen).toEqual({ widthCm: 30, distanceCm: 60 })
    expect(file.sessionLength).toBe('full')
    expect(JSON.parse(JSON.stringify(file))).toEqual(file)
  })

  it('says when the session was the short one', () => {
    expect(buildSessionFile(REAL, null, DEVICE, now, 'short').sessionLength).toBe('short')
  })

  it('leaves out a session record left over from an earlier assessment', () => {
    expect(buildSessionFile(REAL, session('2026-11-28T13:50:00.000Z'), DEVICE, now).session).toBeNull()
    expect(buildSessionFile(REAL, null, DEVICE, now).session).toBeNull()
  })

  it('carries measures only: no name, no samples, no picture or sound', () => {
    const text = JSON.stringify(buildSessionFile(REAL, session('2026-11-28T14:05:40.000Z'), DEVICE, now))
    for (const key of ['"name"', '"samples"', '"video"', '"audio"', '"image"', '"trace"']) expect(text).not.toContain(key)
  })
})

describe('sessionFileName', () => {
  it('is named after the time the assessment started', () => {
    expect(sessionFileName(REAL)).toBe('dyssolution-sessao-2026-11-28-14-05-09.json')
  })
})

describe('shouldAutoSave', () => {
  it('saves a real session while developing, and not in a deployed build', () => {
    expect(shouldAutoSave('', true, REAL)).toBe(true)
    expect(shouldAutoSave('', false, REAL)).toBe(false)
  })

  it('does not save a simulated record by itself: it is nobody\'s session', () => {
    expect(isSimulated(DEMO_RECORD)).toBe(true)
    expect(isSimulated(REAL)).toBe(false)
    expect(shouldAutoSave('', true, DEMO_RECORD)).toBe(false)
  })

  it('follows ?save=1 and ?save=0 whatever the build', () => {
    expect(shouldAutoSave('?save=1', false, REAL)).toBe(true)
    expect(shouldAutoSave('?save=1', true, DEMO_RECORD)).toBe(true)
    expect(shouldAutoSave('?save=0', true, REAL)).toBe(false)
  })

  it('offers the file while developing or when asked', () => {
    expect(canSave('', true)).toBe(true)
    expect(canSave('', false)).toBe(false)
    expect(canSave('?save=1', false)).toBe(true)
    expect(canSave('?save=0', true)).toBe(false)
  })
  it('carries the failed calibration rounds, measures only', () => {
    const round = { attempt: 1, reason: 'accuracy' as const, estimator: 'mediapipe', compared: 1, accuracyDeg: 5.2, precisionDeg: 0.4, accuracyXDeg: 3.1, accuracyYDeg: 4.0, correctLinePct: null, effectiveHz: 29, pointsUsed: 5, screenWidthCm: 30, distanceCm: 60 }
    const file = buildSessionFile(DEMO_RECORD, null, DEVICE, new Date('2026-11-28T15:00:00Z'), 'full', [round, { ...round, attempt: 2 }])
    expect(file.calibrationFailures.map((r) => r.attempt)).toEqual([1, 2])
    expect(JSON.stringify(file.calibrationFailures)).not.toMatch(/samples|image|video|audio/)
    expect(buildSessionFile(DEMO_RECORD, null, DEVICE, new Date()).calibrationFailures).toEqual([])
  })
})
