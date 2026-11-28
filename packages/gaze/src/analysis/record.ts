// From an analysed recording to what the session contract carries: the
// measures of one reading, how far they can be trusted, and whether they are
// given at all. This is where "not measurable" is decided.

import { QUALITY_LIMITS, type QualityLimits } from '../config.ts'
import type { GazeFailure, GazeMeasures, GazeQuality, Outcome, ReadingText } from '../contract.ts'
import type { Fixation } from '../types.ts'
import type { RecordingAnalysis } from './pipeline.ts'
import { mean } from './stats.ts'

/** Words in a text: runs of characters between spaces. The one count every "per minute" figure uses. */
export function wordCount(text: ReadingText): number {
  return text.lines.reduce((n, line) => n + line.split(/\s+/).filter((word) => word.length > 0).length, 0)
}

export function wordsPerMinute(words: number, ms: number): number {
  return ms > 0 ? (words * 60_000) / ms : 0
}

/** Mean duration of the first fixation on each line that has one. */
function meanLineStartFixationMs(fixations: readonly Fixation[], lineCount: number): number | null {
  const first = new Array<number | null>(lineCount).fill(null)
  for (const f of fixations) {
    if (f.line !== null && f.line >= 0 && f.line < lineCount && first[f.line] === null) first[f.line] = f.duration
  }
  return mean(first.filter((ms) => ms !== null))
}

/**
 * The gaze part of a ReadingRecord for a reading no estimator followed: the
 * dot check was never passed, so there was nothing to record with. The clock
 * and the voice of that reading stand on their own.
 */
export function gazeNotRecorded(text: ReadingText): GazeResult {
  return {
    gaze: { status: 'not-measurable', reasons: ['check-failed'] },
    gazeQuality: {
      samplesPerSecond: 0,
      validSamplePct: 0,
      accuracyDeg: null,
      lineChangesDetected: 0,
      lineChangesExpected: Math.max(0, text.lines.length - 1),
    },
  }
}

export interface GazeResultInput {
  /** Whether the dot check before the readings passed (EstimatorCheck.passed). */
  checkPassed: boolean
  /** Mean error on the validation dots shown last before this reading, in degrees. */
  accuracyDeg: number | null
}

export interface GazeResult {
  gaze: Outcome<GazeMeasures, GazeFailure>
  gazeQuality: GazeQuality
}

/**
 * The gaze part of a ReadingRecord, from the analysis of one reading. The
 * measures are given only when every limit holds; otherwise the reasons are.
 */
export function gazeResult(
  analysis: RecordingAnalysis,
  input: GazeResultInput,
  limits: QualityLimits = QUALITY_LIMITS,
): GazeResult {
  const { metrics, sampling } = analysis
  const lineCount = metrics.dwellPerLineMs.length
  const gazeQuality: GazeQuality = {
    samplesPerSecond: sampling.hz ?? 0,
    validSamplePct: sampling.validPct ?? 0,
    accuracyDeg: input.accuracyDeg,
    lineChangesDetected: analysis.sweeps.length,
    lineChangesExpected: analysis.lineChangesExpected,
  }

  const reasons: GazeFailure[] = []
  if (!input.checkPassed) reasons.push('check-failed')
  if (gazeQuality.samplesPerSecond < limits.minSamplesPerSecond) reasons.push('low-sample-rate')
  if (metrics.fixationCount < limits.minFixationsPerLine * lineCount) reasons.push('too-few-fixations')
  if (gazeQuality.lineChangesDetected !== gazeQuality.lineChangesExpected) reasons.push('line-count-mismatch')
  if (reasons.length > 0 || metrics.meanFixationMs === null) {
    return { gaze: { status: 'not-measurable', reasons }, gazeQuality }
  }

  // A line no fixation was given to has no time to report, which is not the same as zero.
  const attributed = new Set(analysis.fixations.map((f) => f.line))
  return {
    gaze: {
      status: 'measured',
      measures: {
        fixationCount: metrics.fixationCount,
        meanFixationMs: metrics.meanFixationMs,
        lineDwellMs: metrics.dwellPerLineMs.map((ms, line) => (attributed.has(line) ? ms : null)),
        meanLineStartFixationMs: meanLineStartFixationMs(analysis.fixations, lineCount),
        regressionCount: metrics.regressionCount,
      },
    },
    gazeQuality,
  }
}
