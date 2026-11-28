// Defaults of the analysis pipeline, of the estimator check and of the quality
// limits. The gaze numbers came from dysdetect, the measurement prototype; the
// comments say what evidence each one rests on.

/**
 * How a fixation gets its text line.
 *   sweeps  count the return sweeps seen in the horizontal signal: line 1
 *           until the first sweep, line 2 until the second, and so on.
 *           Needs no vertical accuracy, but assumes the lines are read once,
 *           in order.
 *   height  the line nearest to the gaze height. Needs vertical accuracy
 *           better than half the line spacing.
 */
export type LineAssignment = 'sweeps' | 'height'

export interface PipelineParams {
  /** Samples this close to an invalid sample are not used (blink edges). */
  blinkPadMs: number
  oneEuro: { minCutoff: number; beta: number; dCutoff: number }
  /** The smoothing filter restarts after a gap longer than this. */
  filterResetGapMs: number
  idt: { dispersionDeg: number; minDurationMs: number; maxGapMs: number; maxHeadTrimMs: number }
  /** Leftward movement on the same line beyond this is a regression. */
  regressionMinDeg: number
  lineAssignment: LineAssignment
  /** Return-sweep detection on the horizontal signal, used by the 'sweeps' assignment. */
  sweep: {
    /** Leftward movement of at least this fraction of the typical line width... */
    minDropFraction: number
    /** ...completed within this time. */
    windowMs: number
    /** Two sweeps cannot start closer together than this. */
    minIntervalMs: number
    /** A sweep that starts this soon after the recording begins is the eyes travelling to the first word. */
    startGraceMs: number
    /**
     * One sweep too many, starting this close to the end of the recording and
     * with no line read after it, is the eyes leaving the text to find the
     * key (see dropExitSweep). 0 turns this off.
     */
    endGraceMs: number
  }
  /** 'height' assignment only. Return sweep: to the next line, leftward by at least this fraction of the line width. */
  returnSweepMinFraction: number
}

export const DEFAULT_PIPELINE: PipelineParams = {
  blinkPadMs: 50,
  // Chosen on synthetic 30 Hz reading data (white noise of 6-30 px): the best
  // balance between following saccades and suppressing jitter. Real webcam
  // noise is correlated, so expect to retune on recorded sessions.
  oneEuro: { minCutoff: 1.2, beta: 0.007, dCutoff: 1 },
  filterResetGapMs: 150,
  idt: { dispersionDeg: 1.5, minDurationMs: 100, maxGapMs: 100, maxHeadTrimMs: 70 },
  regressionMinDeg: 1,
  lineAssignment: 'sweeps',
  // From two real sessions of one reader on one laptop (MacBook webcam, 8
  // lines): with MediaPipe, every line change of the target test and of the
  // reading was found, with no false one, for a drop of 0.40 to 0.50 of the
  // line width. A reader's own return sweep covers less than the full line (the
  // first and last fixations sit inside it) and the estimate compresses it
  // further, so 0.55 already missed one. 0.45 is the middle of what worked.
  // Expect to revisit with more readers and equipment.
  //
  // endGraceMs rests on one real reading (session 3 of the prototype): the
  // eyes left the last line about 2 s before the key press, and both estimators
  // saw that as an eighth line change on a text with seven. Provisional.
  sweep: { minDropFraction: 0.45, windowMs: 300, minIntervalMs: 500, startGraceMs: 500, endGraceMs: 2500 },
  returnSweepMinFraction: 0.4,
}

export interface VerdictParams {
  /** Lines by gaze height: not reliable when accuracy (deg) exceeds this fraction of the line spacing (deg). */
  maxAccuracyToLineSpacing: number
  /** Either assignment: not reliable when fewer than this % of target-test fixations get the right line. */
  minCorrectLinePct: number
}

export const DEFAULT_VERDICT: VerdictParams = {
  maxAccuracyToLineSpacing: 0.5,
  minCorrectLinePct: 80,
}

/**
 * The screen assumed when it was not measured: a 13 to 14 inch laptop at arm's
 * length. Browsers do not expose the physical size, so every figure in degrees
 * rests on these unless onboarding measured the width and the camera check
 * estimated the distance. A record says which were measured (SessionRecord.screen).
 */
export const ASSUMED_SCREEN = { widthCm: 30, distanceCm: 60 }

export interface CalibrationLimits {
  /** Mean error on the validation dots above this fails the calibration, in degrees. */
  maxAccuracyDeg: number
  /** ...as does having fewer validation dots than this with enough samples to score. */
  minValidationPoints: number
}

/**
 * When a calibration counts as failed before the dot check is even run. The
 * dot check itself is judged by DEFAULT_VERDICT.minCorrectLinePct.
 *
 * Provisional. The prototype's good sessions were at about 2 degrees; counting
 * line changes needs no vertical accuracy, so this only screens out a fit that
 * went wrong altogether.
 */
export const CALIBRATION_LIMITS: CalibrationLimits = {
  maxAccuracyDeg: 4,
  minValidationPoints: 4,
}

export interface QualityLimits {
  /** Gaze of a reading gives no result below this many samples per second. */
  minSamplesPerSecond: number
  /** ...or with fewer fixations than this per line of the text, on average. */
  minFixationsPerLine: number
}

/**
 * When the gaze of a reading counts as not measurable, on top of the dot check
 * (DEFAULT_VERDICT) and of the line changes having to match the text. Fixed
 * before any session is run, so that who gets a result does not depend on what
 * the result would have been.
 *
 * Both numbers are provisional: they rest on the prototype's three sessions.
 */
export const QUALITY_LIMITS: QualityLimits = {
  // The one session below it ran at 12 to 15 per second (Windows laptop, both
  // estimators on): MediaPipe gave the right line to 71% of the dot-check
  // fixations, against 98 to 100% at 30 per second.
  minSamplesPerSecond: 20,
  // In that same session WebGazer found 13 fixations on 8 lines (1.6 per line)
  // and nothing could be read from them. A simulated reader at 30 per second
  // gives about one per word.
  minFixationsPerLine: 3,
}

export interface VoiceLimits {
  /** Voice of a reading aloud gives no result with less voiced time than this... */
  minVoicedMs: number
  /** ...or with less than the text would take at this many words per minute of voiced time. */
  maxWordsPerVoicedMinute: number
}

/**
 * When the voice of a reading aloud counts as 'no-speech' (analysis/voice.ts).
 * Voiced time is the sum of the stretches the detector marked as speech, so
 * pauses are not in it. Like QUALITY_LIMITS, fixed before any session is run.
 *
 * Both numbers are provisional: no recording of a child reading aloud has been
 * through the detector yet.
 */
export const VOICE_LIMITS: VoiceLimits = {
  // Provisional, resting on nothing measured. A single cough or a short word
  // to someone in the room is assumed to be under a second; the app's own
  // voice helpers (apps/web/src/features/reading/timeline.ts) already ignore
  // less than a second of voice, and this keeps the two in step.
  minVoicedMs: 1000,
  // Alves et al. 2021 (CoDAS, n = 535, 2º–9º ano, research/sources/3-…): the
  // mean plus three standard deviations of oral reading rate stays at or below
  // about 242 words per minute in every school year (8º ano: 162.7 + 3 × 26.4).
  // That rate is over the whole reading, pauses included; voiced time leaves
  // the pauses out, so the same reading is faster per voiced minute. 400 allows
  // for that. How much of a child's reading the detector marks as voiced has
  // not been measured, so the margin is provisional.
  maxWordsPerVoicedMinute: 400,
}
