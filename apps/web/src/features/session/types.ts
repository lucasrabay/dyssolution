import type { ReadingText, TextLayout } from '@dyssolution/gaze'
import type { TextGazeRecord } from '../assessment/types.ts'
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

export interface ReadingSessionProps {
  text: ReadingText
  /** Oral reading also records voice in the reading feature; the session only does gaze. */
  mode: 'oral' | 'silent'
  /** Font size in px; the fixed layout of docs/ux-brief.md §4. Default 32. */
  fontPx?: number
  /** Called once the text is laid out, with line boxes relative to the text block. */
  onLayout?: (layout: TextLayout, block: { width: number; height: number }) => void
  onLiveGaze?: (gaze: LiveGaze) => void
  /** Called when the reader finishes. `provenance` says if the gaze was real. */
  onDone: (record: TextGazeRecord, info: { provenance: Provenance; lineTimesMs: (number | null)[] }) => void
  /** Called when the session cannot measure (no face, bad signal), with a reason in PT-BR. */
  onUnmeasurable?: (reason: string) => void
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
