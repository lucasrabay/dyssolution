// Turns one finished reading (trace + gaze session) into the ReadingTextResult
// the result feature reads. Pure, so it is tested without a browser.

import type { ReadingTextResult } from '../assessment/types.ts'
import type { TextGazeRecord } from '../assessment/types.ts'
import {
  buildWordMap,
  eyeVoiceSpanMs,
  gazeLineEntries,
  voiceLineEntries,
  voiceLineTimes,
  voiceSpan,
  wordsPerMinute,
  type ReadingTrace,
} from './timeline.ts'

export interface TextResultInput {
  trace: ReadingTrace
  /** The gaze session, when the camera was used. */
  session: TextGazeRecord | null
  /** Time per line from the gaze session, when there was one. */
  sessionLineTimes: (number | null)[] | null
}

/**
 * Reading time is the voice's span (first onset to last offset) when there is
 * voice, since the "Terminei" press adds the time to reach the button;
 * otherwise the session's time, otherwise the time the text was on screen.
 * Time per line comes from the gaze when there is a session, and from the
 * voice heuristic (./timeline.ts) otherwise. Errors stay null: they need
 * word-level recognition, which is not bundled.
 */
export function textResult({ trace, session, sessionLineTimes }: TextResultInput): ReadingTextResult {
  const map = buildWordMap(trace.lines)
  const segs = trace.voice ?? []
  const span = voiceSpan(segs)
  const voiceMs = span ? span.endMs - span.startMs : 0
  const readingMs = Math.round(voiceMs >= 1000 ? voiceMs : (session?.readingMs ?? trace.durationMs))
  const evs =
    trace.gaze && segs.length > 0 ? eyeVoiceSpanMs(gazeLineEntries(trace.gaze, map.lineCount), voiceLineEntries(map, segs)) : null
  const lineTimesMs = sessionLineTimes
    ? sessionLineTimes.map((v) => (v === null ? null : Math.round(v)))
    : segs.length > 0
      ? voiceLineTimes(map, segs).map((v) => (v === null ? null : Math.round(v)))
      : trace.lines.map(() => null)
  return {
    textId: trace.textId,
    wordCount: map.words.length,
    lineCount: map.lineCount,
    readingMs,
    wcpm: trace.voice ? wordsPerMinute(map.words.length, segs) : null,
    errors: null,
    eyeVoiceSpanMs: evs,
    lineTimesMs,
    session,
  }
}

/**
 * Share of the reading that could be put on a line, percent: assigned
 * fixations over all fixations. When the session reports no fixations, the
 * share of lines with any dwell time stands in; null without a session.
 */
export function assignableLinePct(session: TextGazeRecord | null, lineCount: number): number | null {
  if (!session) return null
  const m = session.measures
  if (m.fixationCount > 0) return Math.round((100 * (m.fixationCount - m.unassignedFixations)) / m.fixationCount)
  if (lineCount === 0) return null
  const withDwell = m.dwellPerLineMs.filter((d) => d > 0).length
  return withDwell === 0 ? null : Math.round((100 * withDwell) / lineCount)
}

/** Lines the replay marks "não atribuível": no time could be put on them. */
export function unassignableLines(result: Pick<ReadingTextResult, 'lineTimesMs' | 'lineCount'>): number[] {
  const out: number[] = []
  for (let k = 0; k < result.lineCount; k++) {
    const v = result.lineTimesMs[k]
    if (v === null || v === undefined || !(v > 0)) out.push(k)
  }
  return out
}
