// Gaze features from one frame of MediaPipe face landmarks. Pure: no DOM.
//
// Per eye, the iris centre is expressed in the eye's own frame (the line
// between its two corners), so moving the head without moving the eyes
// changes little. Head pose (from the facial transformation matrix) and the
// face's position and size in the image are added so the per-person
// regression can compensate for the head moves the eye frame misses.
//
// Landmark indices are those of the 478-point mesh (468 face + 10 iris).
// "Right"/"left" are the person's own: the right eye is on the image's left.

export interface Landmark {
  x: number
  y: number
  z?: number
}

export const EYE_LANDMARKS = {
  right: { outer: 33, inner: 133, upper: 159, lower: 145, iris: 468 },
  left: { outer: 263, inner: 362, upper: 386, lower: 374, iris: 473 },
} as const

/** Below this eye height / eye width the eye counts as closed (blink). */
export const MIN_EYE_OPENNESS = 0.08

export interface EyeMeasure {
  /** Iris position along the corner-to-corner axis, 0 at the outer corner, 1 at the inner. */
  u: number
  /** Iris offset across the axis (positive = down in the image), in eye widths. */
  v: number
  /** Lid opening divided by eye width. */
  openness: number
  /** Eye width as a fraction of the image width. */
  width: number
}

export interface HeadPose {
  yawDeg: number
  pitchDeg: number
  rollDeg: number
}

export interface FaceObservation {
  /** Feature vector for the regression; null while the eyes are closed. */
  features: number[] | null
  /** Midpoint between the eyes, as a fraction of image width / height (not mirrored). */
  centerX: number
  centerY: number
  /** Distance between the iris centres as a fraction of the image width. */
  interOcular: number
  openness: number
  pose: HeadPose | null
}

/** Number of entries in a feature vector, for checks. */
export const FEATURE_COUNT = 11

const DEG = 180 / Math.PI

function eyeMeasure(lm: readonly Landmark[], idx: (typeof EYE_LANDMARKS)['right' | 'left'], aspect: number): EyeMeasure | null {
  const outer = lm[idx.outer]
  const inner = lm[idx.inner]
  const upper = lm[idx.upper]
  const lower = lm[idx.lower]
  const iris = lm[idx.iris]
  if (!outer || !inner || !upper || !lower || !iris) return null
  // Square pixel space: x scaled by the image aspect (width / height).
  const ax = (inner.x - outer.x) * aspect
  const ay = inner.y - outer.y
  const w2 = ax * ax + ay * ay
  if (!(w2 > 0)) return null
  const ix = (iris.x - outer.x) * aspect
  const iy = iris.y - outer.y
  const width = Math.sqrt(w2)
  const openness = Math.hypot((upper.x - lower.x) * aspect, upper.y - lower.y) / width
  return {
    u: (ix * ax + iy * ay) / w2,
    // Cross product sign: positive when the iris is below the axis for a level eye.
    v: (ax * iy - ay * ix) / w2,
    openness,
    width: width / aspect,
  }
}

/**
 * Euler angles of the 4x4 column-major facial transformation matrix
 * (rotation part only), in degrees. Near zero when facing the camera.
 */
export function headPoseFromMatrix(data: readonly number[]): HeadPose | null {
  if (data.length < 16) return null
  const r = (row: number, col: number) => data[col * 4 + row]
  const sy = Math.max(-1, Math.min(1, -r(2, 0)))
  return {
    pitchDeg: Math.atan2(r(2, 1), r(2, 2)) * DEG,
    yawDeg: Math.asin(sy) * DEG,
    rollDeg: Math.atan2(r(1, 0), r(0, 0)) * DEG,
  }
}

/**
 * Features of one frame. `aspect` is the image width / height. Returns null
 * when the landmarks lack the iris points (the model was not run with them).
 */
export function observeFace(
  landmarks: readonly Landmark[],
  aspect: number,
  matrix: readonly number[] | null,
): FaceObservation | null {
  const right = eyeMeasure(landmarks, EYE_LANDMARKS.right, aspect)
  const left = eyeMeasure(landmarks, EYE_LANDMARKS.left, aspect)
  if (!right || !left) return null
  const ri = landmarks[EYE_LANDMARKS.right.iris]
  const li = landmarks[EYE_LANDMARKS.left.iris]
  const centerX = (ri.x + li.x) / 2
  const centerY = (ri.y + li.y) / 2
  const interOcular = Math.hypot((li.x - ri.x) * aspect, li.y - ri.y) / aspect
  const openness = (right.openness + left.openness) / 2
  const pose = matrix ? headPoseFromMatrix(matrix) : null
  const open = right.openness >= MIN_EYE_OPENNESS && left.openness >= MIN_EYE_OPENNESS
  const features = open
    ? [
        right.u,
        right.v,
        left.u,
        left.v,
        openness,
        pose?.yawDeg ?? 0,
        pose?.pitchDeg ?? 0,
        pose?.rollDeg ?? 0,
        centerX,
        centerY,
        interOcular,
      ]
    : null
  return { features, centerX, centerY, interOcular, openness, pose }
}
