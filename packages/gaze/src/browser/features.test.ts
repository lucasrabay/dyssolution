import { describe, expect, it } from 'vitest'
import { EYE_LANDMARKS, FEATURE_COUNT, headPoseFromMatrix, observeFace, type Landmark } from './features.ts'

/** A 478-point landmark array with level eyes and the irises at fraction `u` along each eye. */
function face(u: number, opts: { open?: number; dy?: number } = {}): Landmark[] {
  const lm: Landmark[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }))
  const open = opts.open ?? 0.3
  const eye = (idx: (typeof EYE_LANDMARKS)['right' | 'left'], outerX: number, innerX: number) => {
    const y = 0.45
    const w = Math.abs(innerX - outerX)
    lm[idx.outer] = { x: outerX, y }
    lm[idx.inner] = { x: innerX, y }
    const mid = (outerX + innerX) / 2
    lm[idx.upper] = { x: mid, y: y - (open * w) / 2 }
    lm[idx.lower] = { x: mid, y: y + (open * w) / 2 }
    lm[idx.iris] = { x: outerX + u * (innerX - outerX), y: y + (opts.dy ?? 0) }
  }
  eye(EYE_LANDMARKS.right, 0.38, 0.46)
  eye(EYE_LANDMARKS.left, 0.62, 0.54)
  return lm
}

describe('observeFace', () => {
  it('puts the iris at its fraction along the eye axis', () => {
    const o = observeFace(face(0.3), 1, null)
    expect(o).not.toBeNull()
    const f = o!.features!
    expect(f).toHaveLength(FEATURE_COUNT)
    expect(f[0]).toBeCloseTo(0.3, 9)
    expect(f[2]).toBeCloseTo(0.3, 9)
    expect(f[1]).toBeCloseTo(0, 9)
    expect(o!.centerX).toBeCloseTo(0.5, 9)
  })

  it('is not changed by moving the whole face (eye frame)', () => {
    const a = observeFace(face(0.6), 1, null)!.features!
    const moved = face(0.6).map((p) => ({ x: p.x + 0.05, y: p.y - 0.03 }))
    const b = observeFace(moved, 1, null)!.features!
    for (let i = 0; i < 5; i++) expect(b[i]).toBeCloseTo(a[i], 9)
    expect(b[8] - a[8]).toBeCloseTo(0.05, 9)
  })

  it('reports an iris below the axis as positive v, in eye widths', () => {
    const f = observeFace(face(0.5, { dy: 0.008 }), 1, null)!.features!
    expect(f[1]).toBeCloseTo(0.1, 6) // 0.008 / 0.08 eye width
    expect(f[3]).toBeCloseTo(-0.1, 6) // the left eye's axis points the other way
  })

  it('gives no features while the eyes are closed', () => {
    const o = observeFace(face(0.5, { open: 0.02 }), 1, null)
    expect(o).not.toBeNull()
    expect(o!.features).toBeNull()
    expect(o!.openness).toBeCloseTo(0.02, 9)
  })

  it('returns null without iris landmarks', () => {
    expect(observeFace(face(0.5).slice(0, 468), 1, null)).toBeNull()
  })

  it('measures inter-ocular distance as a fraction of image width, whatever the aspect', () => {
    const o = observeFace(face(0.5), 4 / 3, null)!
    expect(o.interOcular).toBeCloseTo(0.58 - 0.42, 9)
  })
})

describe('headPoseFromMatrix', () => {
  it('is zero for the identity', () => {
    const p = headPoseFromMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -50, 1])!
    expect(p.yawDeg).toBeCloseTo(0, 9)
    expect(p.pitchDeg).toBeCloseTo(0, 9)
    expect(p.rollDeg).toBeCloseTo(0, 9)
  })

  it('recovers a rotation about the vertical axis as yaw', () => {
    const a = (20 * Math.PI) / 180
    // Column-major R_y(a): columns (cos,0,-sin), (0,1,0), (sin,0,cos).
    const m = [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1]
    const p = headPoseFromMatrix(m)!
    expect(p.yawDeg).toBeCloseTo(20, 6)
    expect(p.pitchDeg).toBeCloseTo(0, 6)
  })
})
