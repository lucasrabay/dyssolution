import { describe, expect, it } from 'vitest'
import { CONTRACT_VERSION, type ReadingText, type SessionRequest } from '../contract.ts'
import { sampleSessionRecord } from './sampleRecord.ts'

function text(id: string, nLines: number, wordsPerLine: number): ReadingText {
  const line = Array.from({ length: wordsPerLine }, (_, i) => `palavra${i}`).join(' ')
  return { id, language: 'pt-BR', origin: 'authored', lines: Array.from({ length: nLines }, () => line) }
}

const REQUEST: SessionRequest = {
  screenWidthCm: 30.4,
  readings: [
    { text: text('s1', 8, 6), mode: 'silent' },
    { text: text('s2', 4, 8), mode: 'silent' },
    { text: text('s3', 5, 7), mode: 'silent' },
    { text: text('a1', 8, 6), mode: 'aloud' },
    { text: text('a2', 4, 8), mode: 'aloud' },
    { text: text('a3', 5, 7), mode: 'aloud' },
  ],
}

describe('sampleSessionRecord', () => {
  const record = sampleSessionRecord(REQUEST)

  it('answers every requested reading, in order', () => {
    expect(record.contractVersion).toBe(CONTRACT_VERSION)
    expect(record.screen).toEqual({ widthCm: 30.4, distanceCm: null })
    expect(record.check).toMatchObject({ estimator: 'mediapipe', passed: true })
    expect(record.readings.map((r) => [r.textId, r.mode])).toEqual(REQUEST.readings.map((t) => [t.text.id, t.mode]))
  })

  it('measures gaze on every text shape, with a time for each line', () => {
    for (const [i, reading] of record.readings.entries()) {
      const lines = REQUEST.readings[i].text.lines.length
      expect(reading.gaze.status, `${reading.textId}: ${JSON.stringify(reading.gaze)}`).toBe('measured')
      if (reading.gaze.status === 'measured') {
        expect(reading.gaze.measures.lineDwellMs).toHaveLength(lines)
        expect(reading.gaze.measures.lineDwellMs.every((ms) => ms !== null && ms > 0)).toBe(true)
      }
      expect(reading.wordCount).toBe(lines * REQUEST.readings[i].text.lines[0].split(' ').length)
      expect(reading.wordsPerMinute).toBeCloseTo((reading.wordCount * 60_000) / reading.readingMs, 6)
    }
  })

  it('has voice measures for the readings aloud and none for the silent ones', () => {
    for (const reading of record.readings) {
      if (reading.mode === 'silent') {
        expect(reading.voice).toBeNull()
      } else {
        expect(reading.voice?.status).toBe('measured')
        if (reading.voice?.status === 'measured') {
          expect(reading.voice.measures.speechMs).toBeLessThan(reading.readingMs)
          expect(reading.voice.measures.wordsPerMinute).toBeGreaterThan(reading.wordsPerMinute)
        }
      }
    }
  })

  it('can show what a session that could not be measured looks like', () => {
    const slow = sampleSessionRecord(REQUEST, { samplesPerSecond: 12, microphone: false })
    for (const reading of slow.readings) {
      expect(reading.gaze.status).toBe('not-measurable')
      if (reading.gaze.status === 'not-measurable') expect(reading.gaze.reasons).toContain('low-sample-rate')
      // The clock still ran.
      expect(reading.readingMs).toBeGreaterThan(0)
      if (reading.mode === 'aloud') expect(reading.voice).toEqual({ status: 'not-measurable', reasons: ['no-microphone'] })
    }

    const silent = sampleSessionRecord(REQUEST, { speech: false })
    for (const reading of silent.readings) {
      if (reading.mode === 'aloud') expect(reading.voice).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
    }

    const failedCheck = sampleSessionRecord(REQUEST, { checkPassed: false })
    expect(failedCheck.check.passed).toBe(false)
    expect(failedCheck.readings.every((r) => r.gaze.status === 'not-measurable')).toBe(true)
  })

  it('is the same record for the same seed, and JSON-safe', () => {
    expect(sampleSessionRecord(REQUEST, { seed: 5 })).toEqual(sampleSessionRecord(REQUEST, { seed: 5 }))
    expect(JSON.parse(JSON.stringify(record))).toEqual(record)
  })
})
