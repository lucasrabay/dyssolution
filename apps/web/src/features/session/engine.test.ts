import type { ReadingRecord } from '@dyssolution/gaze'
import { afterEach, describe, expect, it } from 'vitest'
import { lastSessionRecord, noteReading, releaseGaze, sessionRecord, setCheck } from './engine.ts'

const reading = (textId: string): ReadingRecord => ({
  textId,
  mode: 'silent',
  wordCount: 20,
  readingMs: 9000,
  wordsPerMinute: 133,
  gaze: { status: 'not-measurable', reasons: ['check-failed'] },
  gazeQuality: { samplesPerSecond: 0, validSamplePct: 0, accuracyDeg: null, lineChangesDetected: 0, lineChangesExpected: 3 },
  voice: null,
})

afterEach(() => releaseGaze())

describe('the session record around a release', () => {
  it('is kept when the camera is released, so the result screen can still save it', () => {
    setCheck({ estimator: 'mediapipe', correctLinePct: 92, passed: true })
    noteReading(reading('a'))
    noteReading(reading('b'))
    releaseGaze()

    // The live session is empty again...
    expect(sessionRecord().readings).toEqual([])
    expect(sessionRecord().check.passed).toBe(false)
    // ...and the one that ended is still there.
    const kept = lastSessionRecord()
    expect(kept?.check).toEqual({ estimator: 'mediapipe', correctLinePct: 92, passed: true })
    expect(kept?.readings.map((r) => r.textId)).toEqual(['a', 'b'])
  })

  it('is not wiped by a second release, or by the release that starts the next session', () => {
    noteReading(reading('a'))
    releaseGaze()
    releaseGaze()
    releaseGaze()
    expect(lastSessionRecord()?.readings.map((r) => r.textId)).toEqual(['a'])
  })

  it('is replaced by the next session that did something', () => {
    noteReading(reading('a'))
    releaseGaze()
    noteReading(reading('c'))
    releaseGaze()
    expect(lastSessionRecord()?.readings.map((r) => r.textId)).toEqual(['c'])
  })

  it('keeps a session whose calibration failed and that read nothing: that is a result too', () => {
    setCheck({ estimator: 'webgazer', correctLinePct: 40, passed: false })
    releaseGaze()
    expect(lastSessionRecord()?.check.passed).toBe(false)
    expect(lastSessionRecord()?.readings).toEqual([])
  })
})
