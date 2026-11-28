// Shared data types. Coordinates are CSS pixels of the viewport unless a name
// says otherwise; times are milliseconds on the performance.now() timeline.

/** One gaze estimate. `x`/`y` are null when the provider has no valid estimate. */
export interface GazeSample {
  t: number
  x: number | null
  y: number | null
  confidence?: number
}

export interface Point {
  x: number
  y: number
}

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** Area of interest for one word of the passage. */
export interface WordBox extends Box {
  index: number
  line: number
  text: string
}

/** One text line: vertical band of the line box, horizontal extent of its words. */
export interface LineBox extends Box {
  index: number
  centerY: number
}

export interface TextLayout {
  lines: LineBox[]
  words: WordBox[]
}

export interface Fixation {
  index: number
  tStart: number
  tEnd: number
  duration: number
  x: number
  y: number
  /** Number of samples in the fixation. */
  n: number
  /** Index of the assigned text line, or null when off the text. */
  line: number | null
}

/**
 * forward       same line, not a regression
 * regression    same line, leftward beyond the threshold
 * return-sweep  to the next line with a large leftward movement
 * other         any other line change, or a fixation off the text
 */
export type SaccadeKind = 'forward' | 'regression' | 'return-sweep' | 'other'

export interface Saccade {
  from: number
  to: number
  tStart: number
  tEnd: number
  x1: number
  y1: number
  x2: number
  y2: number
  dx: number
  dy: number
  kind: SaccadeKind
}

/** What is needed to convert between pixels and degrees of visual angle. */
export interface ScreenGeometry {
  screenWidthCm: number
  /** Screen width in CSS pixels (window.screen.width). */
  screenWidthPx: number
  distanceCm: number
}

/** Interval during which a calibration or validation target was being fixated. */
export interface TargetWindow {
  x: number
  y: number
  tStart: number
  tEnd: number
}

/** One pause of the moving target: where it was, and on which simulated line/word. */
export interface TargetStep {
  tOn: number
  tOff: number
  x: number
  y: number
  line: number
  word: number
}
