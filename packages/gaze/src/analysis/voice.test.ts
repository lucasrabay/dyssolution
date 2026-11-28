import { describe, expect, it } from 'vitest'
import { VOICE_LIMITS } from '../config.ts'
import { voiceResult, type SpeechSegment } from './voice.ts'

/** The text appears at 1 s and the key is pressed at 31 s, on the detector's clock. */
const WINDOW = { startMs: 1_000, endMs: 31_000 }
/** A 50-word text, five lines. */
const WORDS = 50

/** One stretch per line, with a pause between lines: 2 s to 28 s, 22 s of it voiced. */
const READING: SpeechSegment[] = [
  { startMs: 2_000, endMs: 6_500 },
  { startMs: 7_500, endMs: 12_000 },
  { startMs: 13_000, endMs: 17_000 },
  { startMs: 18_000, endMs: 22_500 },
  { startMs: 23_500, endMs: 28_000 },
]

function measured(result: ReturnType<typeof voiceResult>) {
  if (result.status !== 'measured') throw new Error(`not measurable: ${result.reasons.join(', ')}`)
  return result.measures
}

describe('voiceResult', () => {
  it('times a normal reading from the first to the last moment of speech', () => {
    const m = measured(voiceResult(READING, WINDOW, WORDS))
    expect(m.speechMs).toBe(26_000)
    expect(m.wordsPerMinute).toBeCloseTo((50 * 60_000) / 26_000, 6)
  })

  it('counts the pauses inside the reading as part of its time', () => {
    const steady = measured(voiceResult([{ startMs: 2_000, endMs: 28_000 }], WINDOW, WORDS))
    const paused = measured(voiceResult(READING, WINDOW, WORDS))
    expect(paused.speechMs).toBe(steady.speechMs)
  })

  it('cuts off speech that starts before the text appears', () => {
    const early = [{ startMs: 0, endMs: 6_500 }, ...READING.slice(1)]
    expect(measured(voiceResult(early, WINDOW, WORDS)).speechMs).toBe(28_000 - 1_000)
  })

  it('cuts off speech that goes on after the key press', () => {
    const late = [...READING.slice(0, -1), { startMs: 23_500, endMs: 40_000 }]
    expect(measured(voiceResult(late, WINDOW, WORDS)).speechMs).toBe(31_000 - 2_000)
  })

  it('ignores speech wholly outside the window', () => {
    const chatter = [{ startMs: -5_000, endMs: 500 }, ...READING, { startMs: 32_000, endMs: 35_000 }]
    expect(measured(voiceResult(chatter, WINDOW, WORDS)).speechMs).toBe(26_000)
  })

  it('accepts segments out of order or overlapping', () => {
    const messy = [READING[3], READING[0], { startMs: 2_500, endMs: 3_000 }, READING[4], READING[1], READING[2]]
    expect(voiceResult(messy, WINDOW, WORDS)).toEqual(voiceResult(READING, WINDOW, WORDS))
  })

  it('gives no-speech for a cough and nothing else', () => {
    expect(voiceResult([{ startMs: 5_000, endMs: 5_400 }], WINDOW, WORDS)).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
  })

  it('gives no-speech for two coughs far apart, although they span the window', () => {
    const coughs = [
      { startMs: 1_500, endMs: 1_900 },
      { startMs: 30_000, endMs: 30_400 },
    ]
    expect(voiceResult(coughs, WINDOW, WORDS)).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
  })

  it('gives no-speech for silence', () => {
    expect(voiceResult([], WINDOW, WORDS)).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
  })

  it('gives no-speech when the speech was all before or after the reading', () => {
    expect(voiceResult([{ startMs: 32_000, endMs: 50_000 }], WINDOW, WORDS)).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
  })

  it('gives no-speech for speech too short to be a reading of this text, though over a second', () => {
    // One line of five: 4.5 s voiced, where 50 words need at least 7.5 s at 400 words per voiced minute.
    expect((WORDS * 60_000) / VOICE_LIMITS.maxWordsPerVoicedMinute).toBeGreaterThan(4_500)
    expect(voiceResult(READING.slice(0, 1), WINDOW, WORDS)).toEqual({ status: 'not-measurable', reasons: ['no-speech'] })
    // The same stretch is a reading of a 10-word text.
    expect(measured(voiceResult(READING.slice(0, 1), WINDOW, 10)).speechMs).toBe(4_500)
  })

  it('gives no-microphone when there was none', () => {
    expect(voiceResult(null, WINDOW, WORDS)).toEqual({ status: 'not-measurable', reasons: ['no-microphone'] })
  })

  it('uses the limits it is given', () => {
    const strict = { minVoicedMs: 30_000, maxWordsPerVoicedMinute: VOICE_LIMITS.maxWordsPerVoicedMinute }
    expect(voiceResult(READING, WINDOW, WORDS, strict).status).toBe('not-measurable')
    const lax = { minVoicedMs: 100, maxWordsPerVoicedMinute: 100_000 }
    expect(voiceResult([{ startMs: 5_000, endMs: 5_400 }], WINDOW, WORDS, lax).status).toBe('measured')
  })
})
