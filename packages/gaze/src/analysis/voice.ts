// From the stretches of speech a voice detector heard to the voice part of a
// ReadingRecord. Pure: no audio and no browser APIs come in, only times, so the
// server can import it and the tests need no microphone. The detector itself
// runs in the browser (docs/privacy.md); this decides what its output means.

import { VOICE_LIMITS, type VoiceLimits } from '../config.ts'
import type { Outcome, VoiceFailure, VoiceMeasures } from '../contract.ts'
import { wordsPerMinute } from './record.ts'

/** A stretch of detected speech, in milliseconds on the same clock as the window. */
export interface SpeechSegment {
  startMs: number
  endMs: number
}

/** From the text appearing to the key press that ended the reading, on the detector's clock. */
export interface ReadingWindow {
  startMs: number
  endMs: number
}

/** The parts of `segments` inside `window`, in order, with overlaps merged. */
function speechInside(segments: readonly SpeechSegment[], window: ReadingWindow): SpeechSegment[] {
  const clipped = segments
    .map((s) => ({ startMs: Math.max(s.startMs, window.startMs), endMs: Math.min(s.endMs, window.endMs) }))
    .filter((s) => s.endMs > s.startMs)
    .sort((a, b) => a.startMs - b.startMs)
  const merged: SpeechSegment[] = []
  for (const s of clipped) {
    const last = merged[merged.length - 1]
    if (last && s.startMs <= last.endMs) last.endMs = Math.max(last.endMs, s.endMs)
    else merged.push({ ...s })
  }
  return merged
}

/**
 * The voice part of a ReadingRecord for a reading aloud.
 *
 * `segments` is null when there was no microphone, or permission was refused.
 * Speech outside the window is cut off at its edges: talking before the text
 * appeared or after the key press is not part of the reading.
 *
 * `speechMs` is from the first to the last moment of speech inside the window,
 * pauses included. It is a time, not a count of words said: nothing here knows
 * which words were spoken, and `wordsPerMinute` assumes the whole text was read.
 *
 * 'no-speech' is decided on the voiced time (the sum of the speech segments),
 * not on `speechMs`: a cough at the start and another at the end span the
 * whole window but are not a reading. It is given when the voiced time is too
 * short to be a reading of this text, not only when it is zero, because a
 * detector also fires on a cough, a word to someone in the room or a chair
 * moving. Too short means under `limits.minVoicedMs`, or faster than
 * `limits.maxWordsPerVoicedMinute` would allow for `wordCount` words. A reader
 * who stopped after a line or two also falls below it: then there is no
 * reading of the text to time, which is what the failure says.
 */
export function voiceResult(
  segments: readonly SpeechSegment[] | null,
  window: ReadingWindow,
  wordCount: number,
  limits: VoiceLimits = VOICE_LIMITS,
): Outcome<VoiceMeasures, VoiceFailure> {
  if (segments === null) return { status: 'not-measurable', reasons: ['no-microphone'] }

  const speech = speechInside(segments, window)
  const voicedMs = speech.reduce((sum, s) => sum + (s.endMs - s.startMs), 0)
  const minVoicedMs = Math.max(limits.minVoicedMs, (wordCount * 60_000) / limits.maxWordsPerVoicedMinute)
  if (speech.length === 0 || voicedMs < minVoicedMs) return { status: 'not-measurable', reasons: ['no-speech'] }

  const speechMs = Math.round(speech[speech.length - 1].endMs - speech[0].startMs)
  return { status: 'measured', measures: { speechMs, wordsPerMinute: wordsPerMinute(wordCount, speechMs) } }
}
