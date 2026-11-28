// The seam between the two halves of the team. The app hands the session a
// ReadingText and gets a SessionRecord back; nothing else crosses.
//
// Version 0 is a draft built from what the dysdetect prototype computes.
// Changing this file needs a reviewer from each pair (see CONTRIBUTING.md).

import type { ReadingMetrics } from './analysis/metrics.ts'

/** Raise this on any change the other side has to react to. */
export const CONTRACT_VERSION = 0

export type EstimatorId = 'mediapipe' | 'webgazer'

/**
 * A text to read. Line breaks are fixed by the author, not by the browser, so
 * every screen shows the same lines and the analysis knows how many to expect.
 */
export interface ReadingText {
  id: string
  language: 'pt-BR'
  /** Written by a person, or generated for this reader. */
  origin: 'authored' | 'generated'
  lines: string[]
}

/** How far the measures of a session can be trusted. */
export interface SessionQuality {
  /** The estimator that was kept for the reading. */
  estimator: EstimatorId
  samplesPerSecond: number
  /** Share of samples with a usable gaze estimate, in percent. */
  validSamplePct: number
  /** Mean error on the validation dots, in degrees of visual angle. */
  accuracyDeg: number | null
  /** Dot check: share of fixations given the right line, in percent. */
  correctLinePct: number | null
  /** Reading: line changes found, against the number the text has. */
  lineChangesDetected: number
  lineChangesExpected: number
}

/**
 * What a finished session produces. It holds measures only: no video, no
 * images and no raw gaze samples (see docs/privacy.md).
 */
export interface SessionRecord {
  contractVersion: number
  textId: string
  /** ISO 8601 time at which the reading started. */
  startedAt: string
  readingMs: number
  quality: SessionQuality
  measures: ReadingMetrics
}
