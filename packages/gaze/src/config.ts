// Defaults of the analysis pipeline and of the estimator check. Every number
// here came from dysdetect, the measurement prototype; the comments say what
// evidence each one rests on.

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
  sweep: { minDropFraction: 0.45, windowMs: 300, minIntervalMs: 500, startGraceMs: 500 },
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
