// Checks of the camera picture before calibration, and the screen geometry
// used to express errors in degrees. Pure: no DOM. The brightness itself is
// measured by LumaProbe in camera.ts.

import type { ScreenGeometry } from '../types.ts'
import type { FaceBox } from './provider.ts'

/**
 * Width of the face landmark box of an adult, cm (cheek to cheek; about 14 cm
 * for an adult, less for a child). Every provider gives the face as a box, so
 * distance is estimated from its width.
 */
export const FACE_WIDTH_CM = 14
/** Horizontal field of view assumed for a laptop webcam, degrees. */
export const ASSUMED_HFOV_DEG = 60
/** Viewing distance used when it cannot be estimated, cm. */
export const DEFAULT_DISTANCE_CM = 60
/**
 * Physical screen width assumed when the operator gives none, cm: a 13 to 14
 * inch laptop. Browsers do not expose the physical size, so every figure in
 * degrees rests on this unless `?screenCm=` is given.
 */
export const DEFAULT_SCREEN_WIDTH_CM = 30

/**
 * Viewing distance from the face width in the image (a fraction of the image
 * width), assuming the camera's field of view and an adult's face width.
 * Rough (±20%), but enough to coach "closer / farther" and to scale degrees.
 */
export function estimateDistanceCm(faceWidth: number, hfovDeg = ASSUMED_HFOV_DEG, faceCm = FACE_WIDTH_CM): number | null {
  if (!(faceWidth > 0)) return null
  const imageWidthCmAtFace = faceCm / faceWidth
  return imageWidthCmAtFace / (2 * Math.tan((hfovDeg * Math.PI) / 360))
}

export type DistanceVerdict = 'perto' | 'ok' | 'longe'

export interface Framing {
  centered: boolean
  /** Which way to move: offset of the face centre from the image centre, -0.5..0.5 (image coordinates, not mirrored). */
  offsetX: number
  offsetY: number
  distance: DistanceVerdict
  distanceCm: number | null
}

export const FRAMING_LIMITS = {
  /** Face centre within this fraction of the image centre, each axis. */
  maxOffsetX: 0.15,
  maxOffsetY: 0.18,
  minDistanceCm: 40,
  maxDistanceCm: 80,
}

/** Framing of the face box a provider reports (fractions of the frame, unmirrored). */
export function assessFraming(face: FaceBox, limits = FRAMING_LIMITS): Framing {
  const offsetX = face.x + face.w / 2 - 0.5
  const offsetY = face.y + face.h / 2 - 0.45 // a well-framed face sits a little above the middle
  const distanceCm = estimateDistanceCm(face.w)
  const distance: DistanceVerdict =
    distanceCm === null ? 'ok' : distanceCm < limits.minDistanceCm ? 'perto' : distanceCm > limits.maxDistanceCm ? 'longe' : 'ok'
  return {
    centered: Math.abs(offsetX) <= limits.maxOffsetX && Math.abs(offsetY) <= limits.maxOffsetY,
    offsetX,
    offsetY,
    distance,
    distanceCm,
  }
}

export type LightVerdict = 'escuro' | 'ok' | 'claro'

/** Too dark below 60 (iris edges vanish in noise), washed out above 210. */
export function assessLight(luma: number | null): LightVerdict | null {
  if (luma === null) return null
  return luma < 60 ? 'escuro' : luma > 210 ? 'claro' : 'ok'
}

/** Effective rate below which calibration is not attempted (research/evidence.md: plan for 15-22 Hz). */
export const MIN_EFFECTIVE_HZ = 15

export interface GeometryInput {
  screenWidthPx: number
  screenWidthCm?: number | null
  distanceCm?: number | null
}

/** Geometry for degree conversion; a distance outside 30-120 cm falls back to the default. */
export function screenGeometry(input: GeometryInput): ScreenGeometry {
  const d = input.distanceCm
  return {
    screenWidthPx: input.screenWidthPx,
    screenWidthCm: input.screenWidthCm && input.screenWidthCm > 5 ? input.screenWidthCm : DEFAULT_SCREEN_WIDTH_CM,
    distanceCm: d && d >= 30 && d <= 120 ? d : DEFAULT_DISTANCE_CM,
  }
}
