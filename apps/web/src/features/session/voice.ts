// The voice part of a reading aloud, from the stretches of speech a
// voice-activity detector heard. Pure.
//
// A stand-in: the measure itself is being written in the gaze package
// (`voiceResult` in packages/gaze/src/analysis/, with its limits in
// config.ts). It has the same inputs and output, so when that lands this file
// goes and record.ts imports the other.

import { wordsPerMinute, type Outcome, type VoiceFailure, type VoiceMeasures } from '@dyssolution/gaze'

export interface SpeechSegment {
  startMs: number
  endMs: number
}

/**
 * Less speech than this in the whole window is a cough or a word to someone
 * else, not a reading. Provisional: it rests on no recordings yet.
 */
export const MIN_SPEECH_MS = 1000

/**
 * `segments` and `window` are on the same clock. Speech outside the window
 * (before the text appeared, after the key press) is cut off; `speechMs` runs
 * from the first to the last moment of speech inside it.
 */
export function voiceResult(
  segments: readonly SpeechSegment[],
  window: { startMs: number; endMs: number },
  words: number,
): Outcome<VoiceMeasures, VoiceFailure> {
  const inside = segments
    .map((s) => ({ startMs: Math.max(s.startMs, window.startMs), endMs: Math.min(s.endMs, window.endMs) }))
    .filter((s) => s.endMs > s.startMs)
  const spoken = inside.reduce((ms, s) => ms + (s.endMs - s.startMs), 0)
  if (spoken < MIN_SPEECH_MS) return { status: 'not-measurable', reasons: ['no-speech'] }
  const speechMs = Math.round(Math.max(...inside.map((s) => s.endMs)) - Math.min(...inside.map((s) => s.startMs)))
  return { status: 'measured', measures: { speechMs, wordsPerMinute: wordsPerMinute(words, speechMs) } }
}
