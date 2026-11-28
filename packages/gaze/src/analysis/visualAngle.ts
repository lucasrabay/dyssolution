// Pixel <-> degree-of-visual-angle conversion.
//
// Assumes square pixels, a flat screen perpendicular to the line of sight, and
// the eye on the normal through a given centre point at `distanceCm`.

import type { Point, ScreenGeometry } from '../types.ts'

const DEG = Math.PI / 180

export function cmPerPx(g: ScreenGeometry): number {
  return g.screenWidthCm / g.screenWidthPx
}

/** Angle subtended by a length of `px` pixels centred on the line of sight. */
export function pxToDeg(px: number, g: ScreenGeometry): number {
  return (2 * Math.atan((px * cmPerPx(g)) / (2 * g.distanceCm))) / DEG
}

/** Inverse of pxToDeg. */
export function degToPx(deg: number, g: ScreenGeometry): number {
  return (2 * g.distanceCm * Math.tan((deg * DEG) / 2)) / cmPerPx(g)
}

/**
 * Exact angle between the two gaze rays that hit screen points `a` and `b`,
 * for an eye in front of `center`. Unlike pxToDeg this stays correct away
 * from the centre of the screen, where a pixel subtends a smaller angle.
 */
export function angularDistanceDeg(a: Point, b: Point, g: ScreenGeometry, center: Point): number {
  const k = cmPerPx(g)
  const d = g.distanceCm
  const ax = (a.x - center.x) * k
  const ay = (a.y - center.y) * k
  const bx = (b.x - center.x) * k
  const by = (b.y - center.y) * k
  // Rays (ax, ay, d) and (bx, by, d): angle = atan2(|cross|, dot).
  const cx = ay * d - d * by
  const cy = d * bx - ax * d
  const cz = ax * by - ay * bx
  const dot = ax * bx + ay * by + d * d
  return Math.atan2(Math.hypot(cx, cy, cz), dot) / DEG
}
