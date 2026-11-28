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
 * One result for a text read over several screens (./texts.ts). Times, counts
 * and lines add up in reading order; WCPM is the words over the summed voiced
 * time, recovered from each screen's own WCPM; the eye-voice span is the mean
 * of the screens weighted by words. Any of these is null as soon as one screen
 * lacks it, so a partly measured text never passes for a fully measured one.
 */
export function mergeScreenResults(textId: string, parts: readonly ReadingTextResult[]): ReadingTextResult {
  if (parts.length === 0) throw new Error('mergeScreenResults needs at least one screen')
  if (parts.length === 1) return { ...parts[0], textId, screenCount: 1 }
  const sum = (f: (p: ReadingTextResult) => number) => parts.reduce((a, p) => a + f(p), 0)
  const wordCount = sum((p) => p.wordCount)
  const allWcpm = parts.every((p) => p.wcpm !== null && p.wcpm > 0)
  const voicedMinutes = allWcpm ? sum((p) => p.wordCount / (p.wcpm as number)) : 0
  const spans = parts.filter((p) => p.eyeVoiceSpanMs !== null)
  const spanWords = spans.reduce((a, p) => a + p.wordCount, 0)
  const sessions = parts.map((p) => p.session)
  return {
    textId,
    wordCount,
    lineCount: sum((p) => p.lineCount),
    readingMs: sum((p) => p.readingMs),
    wcpm: allWcpm && voicedMinutes > 0 ? wordCount / voicedMinutes : null,
    errors: parts.every((p) => p.errors !== null) ? sum((p) => p.errors as number) : null,
    eyeVoiceSpanMs:
      spans.length === parts.length && spanWords > 0
        ? Math.round(spans.reduce((a, p) => a + (p.eyeVoiceSpanMs as number) * p.wordCount, 0) / spanWords)
        : null,
    lineTimesMs: parts.flatMap((p) => p.lineTimesMs),
    session: sessions.every((s) => s !== null) ? mergeGazeRecords(textId, sessions as TextGazeRecord[]) : null,
    screenCount: parts.length,
  }
}

/**
 * The gaze sessions of a text's screens as one record. Counts and per-line
 * dwell add up; the mean fixation is weighted by fixations and the sampling
 * rate by reading time. The median fixation cannot be recovered from the
 * screens' medians, so it is null.
 */
export function mergeGazeRecords(textId: string, records: readonly TextGazeRecord[]): TextGazeRecord {
  const first = records[0]
  const readingMs = records.reduce((a, r) => a + r.readingMs, 0)
  const fixations = records.reduce((a, r) => a + r.measures.fixationCount, 0)
  const weighted = (value: (r: TextGazeRecord) => number | null, weight: (r: TextGazeRecord) => number): number | null => {
    const known = records.filter((r) => value(r) !== null && weight(r) > 0)
    const w = known.reduce((a, r) => a + weight(r), 0)
    return w > 0 ? known.reduce((a, r) => a + (value(r) as number) * weight(r), 0) / w : null
  }
  const mean = (value: (r: TextGazeRecord) => number | null): number | null => weighted(value, () => 1)
  const total = (f: (r: TextGazeRecord) => number) => records.reduce((a, r) => a + f(r), 0)
  return {
    contractVersion: first.contractVersion,
    textId,
    startedAt: first.startedAt,
    readingMs,
    quality: {
      estimator: first.quality.estimator,
      samplesPerSecond: weighted((r) => r.quality.samplesPerSecond, (r) => r.readingMs) ?? first.quality.samplesPerSecond,
      validSamplePct: weighted((r) => r.quality.validSamplePct, (r) => r.readingMs) ?? first.quality.validSamplePct,
      accuracyDeg: mean((r) => r.quality.accuracyDeg),
      correctLinePct: mean((r) => r.quality.correctLinePct),
      lineChangesDetected: total((r) => r.quality.lineChangesDetected),
      lineChangesExpected: total((r) => r.quality.lineChangesExpected),
    },
    measures: {
      fixationCount: fixations,
      meanFixationMs: weighted((r) => r.measures.meanFixationMs, (r) => r.measures.fixationCount),
      medianFixationMs: null,
      forwardCount: total((r) => r.measures.forwardCount),
      regressionCount: total((r) => r.measures.regressionCount),
      returnSweepCount: total((r) => r.measures.returnSweepCount),
      otherCount: total((r) => r.measures.otherCount),
      unassignedFixations: total((r) => r.measures.unassignedFixations),
      dwellPerLineMs: records.flatMap((r) => r.measures.dwellPerLineMs),
    },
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
