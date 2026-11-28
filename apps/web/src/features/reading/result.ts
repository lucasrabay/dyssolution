// Turns one finished reading (trace + gaze session) into the ReadingTextResult
// the result feature reads. Pure, so it is tested without a browser.

import { wordsPerMinute as wordsPerMinuteOf, type GazeFailure, type ReadingRecord, type VoiceFailure } from '@dyssolution/gaze'
import type { ReadingTextResult, LineShare } from '../assessment/types.ts'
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
  /** The session's record of the reading, when the camera was used. */
  session: ReadingRecord | null
  /** Time per line from the gaze, when it could be measured. */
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
    session: sessions.every((s) => s !== null) ? mergeReadings(textId, sessions as ReadingRecord[]) : null,
    screenCount: parts.length,
  }
}

const GAZE_FAILURES: readonly GazeFailure[] = ['check-failed', 'low-sample-rate', 'too-few-fixations', 'line-count-mismatch']
const VOICE_FAILURES: readonly VoiceFailure[] = ['no-microphone', 'no-speech']

/**
 * The session's records of a text's screens as one record of the text, in the
 * contract's shape. The clock, the words and the line changes add up; the
 * sampling rate is weighted by reading time and the mean fixation by
 * fixations; time per line is the screens' lines one after the other.
 *
 * A text is measured only when every one of its screens was. As soon as one
 * screen's gaze (or voice) gave no result, the text's gives none either, with
 * the reasons of the screens that failed, so a partly measured text never
 * passes for a fully measured one.
 */
export function mergeReadings(textId: string, records: readonly ReadingRecord[]): ReadingRecord {
  const first = records[0]
  const total = (f: (r: ReadingRecord) => number) => records.reduce((a, r) => a + f(r), 0)
  const weighted = (value: (r: ReadingRecord) => number | null, weight: (r: ReadingRecord) => number): number | null => {
    const known = records.filter((r) => value(r) !== null && weight(r) > 0)
    const w = known.reduce((a, r) => a + weight(r), 0)
    return w > 0 ? known.reduce((a, r) => a + (value(r) as number) * weight(r), 0) / w : null
  }
  const wordCount = total((r) => r.wordCount)
  const readingMs = total((r) => r.readingMs)

  const measures = records.map((r) => (r.gaze.status === 'measured' ? r.gaze.measures : null))
  let gaze: ReadingRecord['gaze']
  if (measures.every((m) => m !== null)) {
    const fixationCount = measures.reduce((a, m) => a + m.fixationCount, 0)
    const lineStarts = measures.filter((m) => m.meanLineStartFixationMs !== null)
    const lineStartLines = lineStarts.reduce((a, m) => a + m.lineDwellMs.length, 0)
    gaze = {
      status: 'measured',
      measures: {
        fixationCount,
        meanFixationMs: fixationCount > 0 ? measures.reduce((a, m) => a + m.meanFixationMs * m.fixationCount, 0) / fixationCount : 0,
        lineDwellMs: measures.flatMap((m) => m.lineDwellMs),
        meanLineStartFixationMs:
          lineStartLines > 0
            ? lineStarts.reduce((a, m) => a + (m.meanLineStartFixationMs as number) * m.lineDwellMs.length, 0) / lineStartLines
            : null,
        regressionCount: measures.reduce((a, m) => a + m.regressionCount, 0),
      },
    }
  } else {
    const failed = new Set(records.flatMap((r) => (r.gaze.status === 'not-measurable' ? r.gaze.reasons : [])))
    gaze = { status: 'not-measurable', reasons: GAZE_FAILURES.filter((reason) => failed.has(reason)) }
  }

  let voice: ReadingRecord['voice'] = null
  if (records.every((r) => r.voice !== null)) {
    const voices = records.map((r) => (r.voice?.status === 'measured' ? r.voice.measures : null))
    if (voices.every((v) => v !== null)) {
      const speechMs = voices.reduce((a, v) => a + v.speechMs, 0)
      voice = { status: 'measured', measures: { speechMs, wordsPerMinute: wordsPerMinuteOf(wordCount, speechMs) } }
    } else {
      const failed = new Set(records.flatMap((r) => (r.voice?.status === 'not-measurable' ? r.voice.reasons : [])))
      voice = { status: 'not-measurable', reasons: VOICE_FAILURES.filter((reason) => failed.has(reason)) }
    }
  }

  return {
    textId,
    mode: first.mode,
    wordCount,
    readingMs,
    wordsPerMinute: wordsPerMinuteOf(wordCount, readingMs),
    gaze,
    gazeQuality: {
      samplesPerSecond: weighted((r) => r.gazeQuality.samplesPerSecond, (r) => r.readingMs) ?? first.gazeQuality.samplesPerSecond,
      validSamplePct: weighted((r) => r.gazeQuality.validSamplePct, (r) => r.readingMs) ?? first.gazeQuality.validSamplePct,
      accuracyDeg: weighted((r) => r.gazeQuality.accuracyDeg, () => 1),
      lineChangesDetected: total((r) => r.gazeQuality.lineChangesDetected),
      lineChangesExpected: total((r) => r.gazeQuality.lineChangesExpected),
    },
    voice,
  }
}

/**
 * Share of a text's lines the gaze put a time on, percent, counted over the
 * screens it was read in. Null without a session (no camera).
 *
 * It is counted screen by screen and not from the joined text, because the
 * joined text's gaze is all or nothing (mergeReadings): one screen off by a
 * line change leaves the text with no gaze result, while the gaze still timed
 * the lines of every other screen. A screen whose gaze could not be measured
 * counts as lines with no time; only a text with no measured screen is 0.
 */
export function assignableLinePct(screens: readonly Pick<ReadingTextResult, 'session' | 'lineCount'>[]): number | null {
  const share = lineShare(screens)
  return share === null || share.lines === 0 ? null : Math.round((100 * share.timed) / share.lines)
}

/**
 * The lines of these screens, and how many of them the gaze put a time on
 * (as in assignableLinePct). Counts, so screens of several texts and steps can
 * be pooled (results/scoring.ts, sessionLinePct). Null without a session.
 */
export function lineShare(screens: readonly Pick<ReadingTextResult, 'session' | 'lineCount'>[]): LineShare | null {
  if (screens.every((s) => s.session === null)) return null
  let lines = 0
  let timed = 0
  for (const s of screens) {
    const dwell = s.session?.gaze.status === 'measured' ? s.session.gaze.measures.lineDwellMs : []
    lines += Math.max(s.lineCount, dwell.length)
    timed += dwell.filter((ms) => ms !== null && ms > 0).length
  }
  return { lines, timed }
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
