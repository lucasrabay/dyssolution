import type { ReadingRecord } from '@dyssolution/gaze'
import { afterEach, describe, expect, it } from 'vitest'
import { lastSessionRecord, noteDistanceCm, noteReading, releaseGaze, sessionRecord, setCheck } from './engine.ts'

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

describe('the distance the degrees use', () => {
  it('is not pulled down by leaning in to click Continuar', () => {
    // The camera check reads the distance 5 times a second. A reader at 60 cm
    // leans in for the last few readings, as when reaching for the button.
    for (let i = 0; i < 20; i++) noteDistanceCm(60 + (i % 3) - 1)
    for (let i = 0; i < 3; i++) noteDistanceCm(47)
    expect(sessionRecord().screen.distanceCm).toBe(60)
  })

  it('follows a reader who moves and stays, once the old readings age out', () => {
    for (let i = 0; i < 20; i++) noteDistanceCm(60)
    for (let i = 0; i < 25; i++) noteDistanceCm(70)
    expect(sessionRecord().screen.distanceCm).toBe(70)
  })

  it('is unknown before any reading, and forgotten for the next reader', () => {
    expect(sessionRecord().screen.distanceCm).toBeNull()
    noteDistanceCm(60)
    releaseGaze()
    expect(sessionRecord().screen.distanceCm).toBeNull()
  })

  it('ignores readings that are not numbers', () => {
    noteDistanceCm(60)
    noteDistanceCm(null)
    noteDistanceCm(Number.NaN)
    expect(sessionRecord().screen.distanceCm).toBe(60)
  })
})
