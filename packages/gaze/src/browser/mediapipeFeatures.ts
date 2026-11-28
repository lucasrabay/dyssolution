// Turns MediaPipe FaceLandmarker output into the feature vector that is
// regressed onto screen coordinates. Pure functions, unit-tested.
//
// Features per frame (see PLAN.md in dysdetect for the reasoning):
//   - where each iris sits inside its eye, relative to the corner-to-corner
//     axis and in units of eye width (invariant to head roll and to distance);
//   - how open each eye is (the upper lid follows the eye when looking down);
//   - head rotation (yaw, pitch, roll) and translation from the facial
//     transformation matrix.

import type { FaceBox } from './provider.ts'

export interface Landmark {
  x: number
  y: number
  z?: number
}

/**
 * Landmark indices of the 478-point face mesh. "Right" and "left" are the
 * subject's own. `a` is the corner that appears on the left of an unmirrored
 * image and `b` the one on the right, so both eye axes point the same way.
 */
export const EYE_LANDMARKS = {
  right: { a: 33, b: 133, upper: 159, lower: 145, iris: 468 },
  left: { a: 362, b: 263, upper: 386, lower: 374, iris: 473 },
} as const

export type EyeIndices = (typeof EYE_LANDMARKS)[keyof typeof EYE_LANDMARKS]

export interface EyeFeatures {
  /** Iris offset along the eye axis, in eye widths (0 = midway between the corners). */
  ix: number
  /** Iris offset perpendicular to the eye axis, in eye widths (positive = lower in the image). */
  iy: number
  /** Lid gap divided by eye width. */
  openness: number
}

/** Features of one eye, or null when the landmarks are degenerate. */
export function eyeFeatures(
  landmarks: readonly Landmark[],
  eye: EyeIndices,
  videoWidth: number,
  videoHeight: number,
): EyeFeatures | null {
  // Landmarks are normalised to the frame; go to pixels so distances are isotropic.
  const px = (i: number) => ({ x: landmarks[i].x * videoWidth, y: landmarks[i].y * videoHeight })
  const a = px(eye.a)
  const b = px(eye.b)
  const upper = px(eye.upper)
  const lower = px(eye.lower)
  const iris = px(eye.iris)

  const width = Math.hypot(b.x - a.x, b.y - a.y)
  if (!(width > 1e-6)) return null
  const ux = (b.x - a.x) / width
  const uy = (b.y - a.y) / width
  // Perpendicular to the eye axis, pointing down the image when the axis points right.
  const vx = -uy
  const vy = ux
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2

  return {
    ix: ((iris.x - mx) * ux + (iris.y - my) * uy) / width,
    iy: ((iris.x - mx) * vx + (iris.y - my) * vy) / width,
    openness: Math.hypot(upper.x - lower.x, upper.y - lower.y) / width,
  }
}

export interface HeadPose {
  /** Radians. */
  yaw: number
  pitch: number
  roll: number
  /** Centimetres, in the camera's frame. */
  tx: number
  ty: number
  tz: number
}

export const NEUTRAL_HEAD: HeadPose = { yaw: 0, pitch: 0, roll: 0, tx: 0, ty: 0, tz: 0 }

/**
 * Head pose from the 4x4 facial transformation matrix (16 numbers,
 * column-major). Rotation is decomposed as R = Ry(yaw) Rx(pitch) Rz(roll).
 * A row-major matrix is recognised by its translation sitting in the last
 * column positions and is transposed first.
 */
export function headPoseFromMatrix(data: readonly number[]): HeadPose | null {
  if (data.length !== 16 || !data.every(Number.isFinite)) return null
  let m = data
  const bottomRow = Math.abs(m[3]) + Math.abs(m[7]) + Math.abs(m[11])
  const lastColumn = Math.abs(m[12]) + Math.abs(m[13]) + Math.abs(m[14])
  if (bottomRow > 1e-6 && lastColumn < 1e-6) {
    m = [m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14], m[3], m[7], m[11], m[15]]
  }
  // r(row, col), with any uniform scale removed column by column.
  const scale = [0, 1, 2].map((c) => Math.hypot(m[c * 4], m[c * 4 + 1], m[c * 4 + 2]))
  if (scale.some((s) => !(s > 1e-9))) return null
  const r = (row: number, col: number) => m[col * 4 + row] / scale[col]

  return {
    yaw: Math.atan2(r(0, 2), r(2, 2)),
    pitch: Math.asin(Math.max(-1, Math.min(1, -r(1, 2)))),
    roll: Math.atan2(r(1, 0), r(1, 1)),
    tx: m[12],
    ty: m[13],
    tz: m[14],
  }
}

export type FeatureSet = 'eyes+head' | 'eyes'

/**
 * Fixed scales that bring each feature to a comparable size, so one ridge
 * penalty applies to all. Head-pose scales are deliberately conservative: a
 * head that stays still during calibration then gets almost no weight instead
 * of having its noise amplified (which per-session z-scoring would do).
 */
export const FEATURE_SCALES = { iris: 10, openness: 5, rotation: 2, translation: 1 / 20 }

export const FEATURE_NAMES = [
  'iris_x_right',
  'iris_y_right',
  'iris_x_left',
  'iris_y_left',
  'openness_right',
  'openness_left',
  'head_yaw',
  'head_pitch',
  'head_roll',
  'head_tx',
  'head_ty',
  'head_tz',
]

export function buildFeatureVector(right: EyeFeatures, left: EyeFeatures, head: HeadPose, set: FeatureSet): number[] {
  const s = FEATURE_SCALES
  const eyes = [
    s.iris * right.ix,
    s.iris * right.iy,
    s.iris * left.ix,
    s.iris * left.iy,
    s.openness * right.openness,
    s.openness * left.openness,
  ]
  if (set === 'eyes') return eyes
  return [
    ...eyes,
    s.rotation * head.yaw,
    s.rotation * head.pitch,
    s.rotation * head.roll,
    s.translation * head.tx,
    s.translation * head.ty,
    s.translation * head.tz,
  ]
}

export interface FrameFeatures {
  right: EyeFeatures
  left: EyeFeatures
  head: HeadPose
  vector: number[]
  /** The less open of the two eyes; used for blink detection. */
  openness: number
}

/** Everything the regression needs from one frame, or null if the face is unusable. */
export function extractFeatures(
  landmarks: readonly Landmark[],
  matrix: readonly number[] | null,
  videoWidth: number,
  videoHeight: number,
  set: FeatureSet,
): FrameFeatures | null {
  if (landmarks.length < 478) return null // iris landmarks are 468-477
  const right = eyeFeatures(landmarks, EYE_LANDMARKS.right, videoWidth, videoHeight)
  const left = eyeFeatures(landmarks, EYE_LANDMARKS.left, videoWidth, videoHeight)
  if (!right || !left) return null
  const head = (matrix && headPoseFromMatrix(matrix)) || NEUTRAL_HEAD
  const vector = buildFeatureVector(right, left, head, set)
  if (!vector.every(Number.isFinite)) return null
  return { right, left, head, vector, openness: Math.min(right.openness, left.openness) }
}

/** Bounding box of all landmarks, as fractions of the frame. */
export function faceBoxFromLandmarks(landmarks: readonly Landmark[]): FaceBox | null {
  if (landmarks.length === 0) return null
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const p of landmarks) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}
