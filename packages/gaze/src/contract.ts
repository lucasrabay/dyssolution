// The seam between the two halves of the team. The app hands the session a
// SessionRequest and gets a SessionRecord back; nothing else crosses.
//
//   <ReadingSession request={request} onDone={(record) => …} />
//
// Version 1: several readings per session, silent or aloud, and a result that
// says for each measurement whether it could be made. The reasons are in
// docs/decisions/0004-session-contract-v1.md.
//
// A record describes how a text was read. It carries no score, tier or other
// statement about the reader (docs/claims.md), and no video, audio or raw
// samples (docs/privacy.md).
//
// Changing this file needs a reviewer from each pair (see CONTRIBUTING.md).

/** Raise this on any change the other side has to react to. */
export const CONTRACT_VERSION = 1

export type EstimatorId = 'mediapipe' | 'webgazer'

/**
 * How a text is read. Eyes move differently in the two, so their measures are
 * never pooled or compared with each other.
 */
export type ReadingMode = 'silent' | 'aloud'

/**
 * A text to read. Line breaks are fixed by the author, not by the browser, so
 * every screen shows the same lines and the analysis knows how many to expect.
 */
export interface ReadingText {
  id: string
  language: 'pt-BR'
  /** Written by a person, or generated. Either way it is fixed and checked before anyone reads it. */
  origin: 'authored' | 'generated'
  lines: string[]
}

/** One reading the session asks for. */
export interface ReadingTask {
  text: ReadingText
  mode: ReadingMode
}

/** What the app hands the session. */
export interface SessionRequest {
  /**
   * Read in this order. One text is too little for a stable measure: plan
   * three per mode and compare their medians.
   */
  readings: ReadingTask[]
  /**
   * Width of the screen in centimetres, measured during onboarding. Null when
   * it was not measured: the session then assumes a typical laptop, and every
   * figure in degrees is approximate.
   */
  screenWidthCm: number | null
}

/**
 * The result of one measurement: either its measures, or the reasons there are
 * none. A measurement that fails its quality limits gives no numbers at all,
 * so nothing unreliable can reach a results page by accident.
 */
export type Outcome<Measures, Failure> =
  | { status: 'measured'; measures: Measures }
  | { status: 'not-measurable'; reasons: Failure[] }

/**
 * Why gaze gave no result for a reading. The limits are QUALITY_LIMITS and
 * DEFAULT_VERDICT in config.ts.
 *
 *   check-failed         the dot check before the readings did not pass, so
 *                        line changes cannot be trusted on this setup
 *   low-sample-rate      too few gaze samples per second
 *   too-few-fixations    too few fixations for the number of lines
 *   line-count-mismatch  the line changes found are not the number the text has
 */
export type GazeFailure = 'check-failed' | 'low-sample-rate' | 'too-few-fixations' | 'line-count-mismatch'

/**
 * Why voice gave no result for a reading aloud. The limits are VOICE_LIMITS
 * in config.ts.
 *
 *   no-microphone  none was available, or permission was refused
 *   no-speech      no speech was heard while the text was on screen, or too
 *                  little to be a reading of it: a cough, a word to someone
 *                  in the room, or a reader who stopped after a line or two.
 *                  It does not mean the reader was silent.
 */
export type VoiceFailure = 'no-microphone' | 'no-speech'

/** What the eyes did during one reading. Durations in milliseconds. */
export interface GazeMeasures {
  fixationCount: number
  meanFixationMs: number
  /**
   * Summed fixation time on each line, by line index. Null for a line whose
   * fixations could not be attributed to it.
   */
  lineDwellMs: (number | null)[]
  /** Mean duration of the first fixation on each line. Null when no line has one. */
  meanLineStartFixationMs: number | null
  /**
   * Leftward movements within a line: "how often the eyes went back". A
   * description of this reading; the evidence does not support comparing
   * readers on it.
   */
  regressionCount: number
}

/** How far the gaze measures of one reading can be trusted. Present whether or not they were made. */
export interface GazeQuality {
  samplesPerSecond: number
  /**
   * Share of samples with a gaze estimate, in percent. Not a quality limit: a
   * webcam estimator keeps estimating when it should not.
   */
  validSamplePct: number
  /** Mean error on the validation dots shown last before this reading, in degrees of visual angle. */
  accuracyDeg: number | null
  /** Line changes found, against the number the text has. */
  lineChangesDetected: number
  lineChangesExpected: number
}

/** What the microphone heard during one reading aloud. No audio is kept, only these. */
export interface VoiceMeasures {
  /** From the first to the last moment of speech, in milliseconds. */
  speechMs: number
  /**
   * Words of the text per minute of `speechMs`. It assumes the whole text was
   * said: reading errors are not counted, so this is not "words correct per minute".
   */
  wordsPerMinute: number
}

/** One reading of one text. */
export interface ReadingRecord {
  textId: string
  mode: ReadingMode
  /** Words in the text, the same count every "per minute" figure uses. */
  wordCount: number
  /**
   * From the text appearing to the key press that ended the reading, in
   * milliseconds. A clock, so it is there even when gaze and voice are not.
   */
  readingMs: number
  /** `wordCount` per minute of `readingMs`. */
  wordsPerMinute: number
  gaze: Outcome<GazeMeasures, GazeFailure>
  gazeQuality: GazeQuality
  /** Null for a silent reading. */
  voice: Outcome<VoiceMeasures, VoiceFailure> | null
}

/** The dot check that runs once, before the readings, and picks the estimator. */
export interface EstimatorCheck {
  /** The estimator kept for the readings. Null when none could be started. */
  estimator: EstimatorId | null
  /** Share of dot-check fixations given the right line by the kept estimator, in percent. */
  correctLinePct: number | null
  passed: boolean
}

/**
 * What a finished session produces. It holds measures only: no video, no
 * audio, no images, no raw gaze samples, and nothing that identifies the
 * reader (see docs/privacy.md).
 */
export interface SessionRecord {
  contractVersion: number
  /** ISO 8601 time at which the session started. */
  startedAt: string
  /** Null where a value was not measured and a default was used. */
  screen: { widthCm: number | null; distanceCm: number | null }
  check: EstimatorCheck
  /** One per requested reading, in the order they were read. */
  readings: ReadingRecord[]
}
