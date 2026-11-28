import type { ReadingMode, ReadingRecord, ReadingText, SessionRecord, SessionRequest, TextLayout } from '@dyssolution/gaze'
import type { CalibrationResult, EnvironmentResult, Provenance } from '../assessment/types.ts'

/**
 * One gaze estimate during the reading, for the observer view and replay.
 * In memory only: never stored, never sent (docs/privacy.md).
 */
export interface LiveGaze {
  /** ms since the reading started */
  t: number
  /** CSS px relative to the text block's top-left; null when no estimate */
  x: number | null
  y: number | null
  /** Line the analysis currently believes the eyes are on; null when unknown */
  line: number | null
}

/**
 * Where the voice of a reading aloud comes from: a voice-activity detector
 * that has been listening since `t0`. The session owns the reading's window,
 * so it cuts the segments to it and builds the voice outcome. No audio passes
 * through here, only when speech started and stopped.
 */
export interface VoiceSource {
  /** performance.now() at which the detector's clock started. */
  t0: number
  /** Stretches of speech so far, in ms since `t0`. */
  segments: () => { startMs: number; endMs: number }[]
}

/** What `onDone` says about a reading beside its record. */
export interface ReadingInfo {
  /** 'simulado' when the gaze came from the simulated estimator (`?sim=1`), which the record itself cannot say. */
  provenance: Provenance
}

/** One text read once: the per-reading half of the session. */
export interface TextReadingProps {
  text: ReadingText
  mode: ReadingMode
  /** For a reading aloud. Null or absent means there was no microphone. */
  voice?: VoiceSource | null
  /** Font size in px; the fixed layout of docs/ux-brief.md §4. Default READING_FONT_PX. */
  fontPx?: number
  /**
   * Whether a dot marks the first word before the text appears. True by
   * default: a reading starts with the eyes on line 1. False for a screen that
   * continues the text of the screen before it, which follows with no stop.
   */
  startMarker?: boolean
  /**
   * Called when the text appears, which is when the reading's clock starts,
   * with line boxes relative to the text block.
   */
  onLayout?: (layout: TextLayout, block: { width: number; height: number }) => void
  onLiveGaze?: (gaze: LiveGaze) => void
  /** Called once, when the reader finishes. The record is the contract's, with reasons where a measurement gave none. */
  onDone: (reading: ReadingRecord, info: ReadingInfo) => void
}

/** A whole session for a request: the contract's component. */
export interface ReadingSessionProps {
  request: SessionRequest
  /** The one detector that listens through every reading aloud, when there is a microphone. */
  voice?: VoiceSource | null
  onDone: (record: SessionRecord, info: ReadingInfo) => void
}

export interface CalibrationFlowProps {
  /**
   * A text like the ones this reader will read. The dot check steps over its
   * words, so it is made on lines as wide as the ones that will be read.
   * Without it the check uses the narrowest lines any reader gets.
   */
  probe?: ReadingText
  onDone: (result: CalibrationResult) => void
  /** The operator chose "Continuar só com voz" after a failed calibration. */
  onFallback: () => void
  /** Both rounds failed: what each one measured, so it can be kept (measures only). */
  onFailed?: (rounds: CalibrationFailure[]) => void
}

/** One failed calibration round, as measured. Measures only: no image, no gaze samples. */
export interface CalibrationFailure {
  attempt: number
  /** 'fit': the frames could not be used; 'accuracy': error on the check dots above the limit; 'lines': the moving-dot check missed the line too often. */
  reason: 'fit' | 'accuracy' | 'lines' | null
  estimator: string | null
  compared: number
  accuracyDeg: number | null
  precisionDeg: number | null
  accuracyXDeg: number | null
  accuracyYDeg: number | null
  correctLinePct: number | null
  effectiveHz: number | null
  pointsUsed: number
  screenWidthCm: number
  distanceCm: number
}

export interface EnvironmentCheckProps {
  needsCamera: boolean
  needsMic: boolean
  onDone: (result: EnvironmentResult) => void
  /** Permission denied or no device: continue with fewer sensors. */
  onFallback: (mode: 'voz' | 'toque') => void
  /**
   * Drop the microphone and keep the camera, staying on this check: for a
   * noisy room, or when the microphone fails while the camera works. The
   * caller switches the session to camera only, so needsMic turns false.
   */
  onUseCameraOnly?: () => void
}
