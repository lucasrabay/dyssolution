import { describe, expect, it } from 'vitest'
import {
  buildFeatureVector,
  extractFeatures,
  EYE_LANDMARKS,
  eyeFeatures,
  faceBoxFromLandmarks,
  FEATURE_NAMES,
  headPoseFromMatrix,
  NEUTRAL_HEAD,
  type Landmark,
} from './mediapipeFeatures.ts'

const W = 1280
const H = 720

interface EyeSpec {
  /** Iris offset along / across the eye axis, in eye widths. */
  ix: number
  iy: number
  openness: number
}

/**
 * A 478-point landmark set with two eyes of 60 px width, built in pixels and
 * then optionally rotated about the image centre and scaled, as a tilted or
 * closer head would appear. Returned normalised to the frame, like MediaPipe.
 */
function face(right: EyeSpec, left: EyeSpec, rollDeg = 0, scale = 1): Landmark[] {
  const px: { x: number; y: number }[] = Array.from({ length: 478 }, () => ({ x: W / 2, y: H / 2 }))
  const place = (eye: (typeof EYE_LANDMARKS)[keyof typeof EYE_LANDMARKS], cx: number, cy: number, spec: EyeSpec) => {
    const width = 60
    px[eye.a] = { x: cx - width / 2, y: cy }
    px[eye.b] = { x: cx + width / 2, y: cy }
    px[eye.upper] = { x: cx, y: cy - (spec.openness * width) / 2 }
    px[eye.lower] = { x: cx, y: cy + (spec.openness * width) / 2 }
    px[eye.iris] = { x: cx + spec.ix * width, y: cy + spec.iy * width }
  }
  place(EYE_LANDMARKS.right, 560, 330, right) // subject's right eye is on the image left
  place(EYE_LANDMARKS.left, 720, 330, left)

  const angle = (rollDeg * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return px.map((p) => {
    const dx = (p.x - W / 2) * scale
    const dy = (p.y - H / 2) * scale
    return { x: (W / 2 + dx * cos - dy * sin) / W, y: (H / 2 + dx * sin + dy * cos) / H }
  })
}

const CENTRED: EyeSpec = { ix: 0, iy: 0, openness: 0.3 }

describe('eyeFeatures', () => {
  it('is zero for an iris midway between the corners', () => {
    const f = eyeFeatures(face(CENTRED, CENTRED), EYE_LANDMARKS.right, W, H)!
    expect(f.ix).toBeCloseTo(0, 10)
    expect(f.iy).toBeCloseTo(0, 10)
    expect(f.openness).toBeCloseTo(0.3, 10)
  })

  it('measures iris offsets in eye widths, per eye', () => {
    const landmarks = face({ ix: 0.12, iy: -0.05, openness: 0.25 }, { ix: -0.08, iy: 0.03, openness: 0.35 })
    const right = eyeFeatures(landmarks, EYE_LANDMARKS.right, W, H)!
    const left = eyeFeatures(landmarks, EYE_LANDMARKS.left, W, H)!
    expect(right.ix).toBeCloseTo(0.12, 10)
    expect(right.iy).toBeCloseTo(-0.05, 10)
    expect(right.openness).toBeCloseTo(0.25, 10)
    expect(left.ix).toBeCloseTo(-0.08, 10)
    expect(left.iy).toBeCloseTo(0.03, 10)
    expect(left.openness).toBeCloseTo(0.35, 10)
  })

  it('does not change when the head rolls or moves closer', () => {
    const spec = { ix: 0.1, iy: 0.04, openness: 0.28 }
    for (const [roll, scale] of [[20, 1], [-35, 1], [0, 1.6], [15, 0.7]]) {
      const f = eyeFeatures(face(spec, spec, roll, scale), EYE_LANDMARKS.left, W, H)!
      expect(f.ix).toBeCloseTo(0.1, 9)
      expect(f.iy).toBeCloseTo(0.04, 9)
      expect(f.openness).toBeCloseTo(0.28, 9)
    }
  })

  it('accounts for the frame not being square', () => {
    // The same normalised landmarks on a square frame would give other values.
    const landmarks = face({ ix: 0, iy: 0.1, openness: 0.3 }, CENTRED)
    expect(eyeFeatures(landmarks, EYE_LANDMARKS.right, W, H)!.iy).toBeCloseTo(0.1, 10)
    expect(eyeFeatures(landmarks, EYE_LANDMARKS.right, 1000, 1000)!.iy).not.toBeCloseTo(0.1, 2)
  })

  it('returns null for a collapsed eye', () => {
    const landmarks = face(CENTRED, CENTRED)
    landmarks[EYE_LANDMARKS.right.b] = { ...landmarks[EYE_LANDMARKS.right.a] }
    expect(eyeFeatures(landmarks, EYE_LANDMARKS.right, W, H)).toBeNull()
  })
})

/** Column-major 4x4 for R = Ry(yaw) Rx(pitch) Rz(roll), uniform scale and translation. */
function matrix(yaw: number, pitch: number, roll: number, t: [number, number, number], scale = 1): number[] {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)]
  const R = [
    [cy * cr + sy * sp * sr, -cy * sr + sy * sp * cr, sy * cp],
    [cp * sr, cp * cr, -sp],
    [-sy * cr + cy * sp * sr, sy * sr + cy * sp * cr, cy * cp],
  ]
  const m = new Array<number>(16).fill(0)
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) m[col * 4 + row] = R[row][col] * scale
  m[12] = t[0]
  m[13] = t[1]
  m[14] = t[2]
  m[15] = 1
  return m
}

describe('headPoseFromMatrix', () => {
  it('recovers yaw, pitch, roll and translation', () => {
    const cases: [number, number, number][] = [
      [0, 0, 0],
      [0.3, 0, 0],
      [0, -0.25, 0],
      [0, 0, 0.4],
      [0.2, -0.15, 0.1],
      [-0.35, 0.3, -0.25],
    ]
    for (const [yaw, pitch, roll] of cases) {
      const pose = headPoseFromMatrix(matrix(yaw, pitch, roll, [1.5, -2, -58]))!
      expect(pose.yaw).toBeCloseTo(yaw, 10)
      expect(pose.pitch).toBeCloseTo(pitch, 10)
      expect(pose.roll).toBeCloseTo(roll, 10)
      expect([pose.tx, pose.ty, pose.tz]).toEqual([1.5, -2, -58])
    }
  })

  it('ignores uniform scale in the rotation part', () => {
    const pose = headPoseFromMatrix(matrix(0.2, -0.1, 0.05, [0, 0, -60], 7.5))!
    expect(pose.yaw).toBeCloseTo(0.2, 10)
    expect(pose.pitch).toBeCloseTo(-0.1, 10)
    expect(pose.roll).toBeCloseTo(0.05, 10)
  })

  it('accepts a row-major matrix', () => {
    const cm = matrix(0.2, -0.1, 0.05, [3, 4, -55])
    const rowMajor = Array.from({ length: 16 }, (_, i) => cm[(i % 4) * 4 + Math.floor(i / 4)])
    const pose = headPoseFromMatrix(rowMajor)!
    expect(pose.yaw).toBeCloseTo(0.2, 10)
    expect(pose.pitch).toBeCloseTo(-0.1, 10)
    expect([pose.tx, pose.ty, pose.tz]).toEqual([3, 4, -55])
  })

  it('rejects malformed input', () => {
    expect(headPoseFromMatrix([1, 2, 3])).toBeNull()
    expect(headPoseFromMatrix(new Array(16).fill(0))).toBeNull()
    expect(headPoseFromMatrix(new Array(16).fill(Number.NaN))).toBeNull()
  })
})

describe('feature vector', () => {
  const right = { ix: 0.1, iy: -0.02, openness: 0.3 }
  const left = { ix: 0.08, iy: -0.01, openness: 0.28 }
  const head = { yaw: 0.1, pitch: -0.05, roll: 0.02, tx: 2, ty: -4, tz: -60 }

  it('has the 12 documented features in order, with fixed scales', () => {
    const v = buildFeatureVector(right, left, head, 'eyes+head')
    expect(v).toHaveLength(FEATURE_NAMES.length)
    const expected = [1, -0.2, 0.8, -0.1, 1.5, 1.4, 0.2, -0.1, 0.04, 0.1, -0.2, -3]
    v.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 10))
  })

  it('can leave the head out', () => {
    expect(buildFeatureVector(right, left, head, 'eyes')).toHaveLength(6)
  })

  it('extracts everything from landmarks and matrix', () => {
    const landmarks = face({ ix: 0.1, iy: 0, openness: 0.3 }, { ix: 0.1, iy: 0, openness: 0.2 })
    const f = extractFeatures(landmarks, matrix(0.1, 0, 0, [0, 0, -60]), W, H, 'eyes+head')!
    expect(f.vector).toHaveLength(12)
    expect(f.vector[0]).toBeCloseTo(1, 9)
    expect(f.head.yaw).toBeCloseTo(0.1, 10)
    expect(f.openness).toBeCloseTo(0.2, 10) // the less open eye
  })

  it('uses a neutral head when there is no matrix', () => {
    const f = extractFeatures(face(CENTRED, CENTRED), null, W, H, 'eyes+head')!
    expect(f.head).toEqual(NEUTRAL_HEAD)
    expect(f.vector.slice(6)).toEqual([0, 0, 0, 0, 0, 0])
  })

  it('needs the iris landmarks', () => {
    expect(extractFeatures(face(CENTRED, CENTRED).slice(0, 468), null, W, H, 'eyes+head')).toBeNull()
  })
})

describe('faceBoxFromLandmarks', () => {
  it('bounds all landmarks in frame fractions', () => {
    const box = faceBoxFromLandmarks([{ x: 0.3, y: 0.2 }, { x: 0.6, y: 0.7 }, { x: 0.45, y: 0.4 }])!
    expect(box.x).toBeCloseTo(0.3, 12)
    expect(box.y).toBeCloseTo(0.2, 12)
    expect(box.w).toBeCloseTo(0.3, 12)
    expect(box.h).toBeCloseTo(0.5, 12)
    expect(faceBoxFromLandmarks([])).toBeNull()
  })
})
