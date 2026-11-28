// From what a reading left in memory to the contract's records. Pure: no
// camera, no engine, no clock of its own, so it is tested without a browser.

import {
  analyzeRecording,
  CONTRACT_VERSION,
  DEFAULT_PIPELINE,
  gazeNotRecorded,
  gazeResult,
  voiceResult,
  wordCount,
  wordsPerMinute,
  type EstimatorCheck,
  type GazeSample,
  type ReadingMode,
  type ReadingRecord,
  type ReadingText,
  type ScreenGeometry,
  type SessionRecord,
  type TextLayout,
} from '@dyssolution/gaze'
import type { VoiceSource } from './types.ts'

/** What an estimator recorded during one reading. Samples and layout share one coordinate space. */
export interface RecordedGaze {
  samples: readonly GazeSample[]
  layout: TextLayout
  geometry: ScreenGeometry
  /** Mean error on the validation dots shown last before this reading, in degrees. */
  accuracyDeg: number | null
  /** Whether the dot check passed. */
  checkPassed: boolean
  /**
   * How long after the text appears a large leftward movement is still the
   * eyes arriving, not a line change. Absent: the pipeline's default, for a
   * reading that started with the eyes on the first word.
   */
  startGraceMs?: number
}

export interface ReadingInput {
  text: ReadingText
  mode: ReadingMode
  /** performance.now() when the text appeared and when the reader ended the reading. */
  startT: number
  endT: number
  /** Null when no estimator was running and calibrated: the dot check was never passed. */
  gaze: RecordedGaze | null
  /** For a reading aloud; null or absent when there was no microphone. */
  voice?: VoiceSource | null
}

/** The contract's record of one reading. */
export function readingRecord(input: ReadingInput): ReadingRecord {
  const { text, mode, startT, endT, gaze } = input
  const words = wordCount(text)
  const readingMs = Math.max(0, Math.round(endT - startT))

  // Camera frames are stamped with the time they were shown, so the first to
  // arrive after the text appears can be from before it. Those are not reading.
  const pipeline =
    gaze?.startGraceMs === undefined
      ? DEFAULT_PIPELINE
      : { ...DEFAULT_PIPELINE, sweep: { ...DEFAULT_PIPELINE.sweep, startGraceMs: gaze.startGraceMs } }
  const gazePart = gaze
    ? gazeResult(
        analyzeRecording(gaze.samples.filter((s) => s.t >= startT && s.t <= endT), gaze.layout.lines, gaze.geometry, pipeline),
        { checkPassed: gaze.checkPassed, accuracyDeg: gaze.accuracyDeg },
      )
    : gazeNotRecorded(text)

  // The detector's clock started at `t0`; the reading's window is put on it.
  // What the segments mean, and when they are too little to be a reading, is
  // decided in the gaze package (voiceResult, VOICE_LIMITS).
  let voice: ReadingRecord['voice'] = null
  if (mode === 'aloud') {
    const source = input.voice ?? null
    const t0 = source?.t0 ?? 0
    voice = voiceResult(source ? source.segments() : null, { startMs: startT - t0, endMs: endT - t0 }, words)
  }

  return {
    textId: text.id,
    mode,
    wordCount: words,
    readingMs,
    wordsPerMinute: wordsPerMinute(words, readingMs),
    ...gazePart,
    voice,
  }
}

/** No dot check was run, or none could be: what a record says then. */
export const NO_CHECK: EstimatorCheck = { estimator: null, correctLinePct: null, passed: false }

export interface SessionParts {
  startedAt: string
  /** Null where a value was not measured and a default was used. */
  screen: SessionRecord['screen']
  check: EstimatorCheck
  readings: readonly ReadingRecord[]
}

/** The contract's record of a session. */
export function assembleSessionRecord(parts: SessionParts): SessionRecord {
  return {
    contractVersion: CONTRACT_VERSION,
    startedAt: parts.startedAt,
    screen: { ...parts.screen },
    check: { ...parts.check },
    readings: [...parts.readings],
  }
}
