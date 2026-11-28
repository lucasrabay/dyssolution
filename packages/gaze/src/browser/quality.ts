// Checks of the camera picture before calibration, and the screen geometry
// used to express errors in degrees. Pure: no DOM.

import type { ScreenGeometry } from '../types.ts'
import type { FaceObservation } from './features.ts'

/** Mean adult inter-pupillary distance, cm (about 6.3 cm; children ~5.5 cm). */
export const INTERPUPILLARY_CM = 6.3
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
 * Viewing distance from the iris spacing in the image, assuming the camera's
 * field of view and an adult's inter-pupillary distance. Rough (±20%), but
 * enough to coach "closer / farther" and to scale degrees.
 */
export function estimateDistanceCm(interOcular: number, hfovDeg = ASSUMED_HFOV_DEG, ipdCm = INTERPUPILLARY_CM): number | null {
  if (!(interOcular > 0)) return null
  const imageWidthCmAtFace = ipdCm / interOcular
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
  /** Head turned more than the limit. */
  turned: boolean
}

export const FRAMING_LIMITS = {
  /** Face centre within this fraction of the image centre, each axis. */
  maxOffsetX: 0.15,
  maxOffsetY: 0.18,
  minDistanceCm: 40,
  maxDistanceCm: 80,
  maxYawDeg: 20,
  maxPitchDeg: 20,
}

export function assessFraming(face: FaceObservation, limits = FRAMING_LIMITS): Framing {
  const offsetX = face.centerX - 0.5
  const offsetY = face.centerY - 0.45 // eyes sit a little above the middle of a well-framed face
  const distanceCm = estimateDistanceCm(face.interOcular)
  const distance: DistanceVerdict =
    distanceCm === null ? 'ok' : distanceCm < limits.minDistanceCm ? 'perto' : distanceCm > limits.maxDistanceCm ? 'longe' : 'ok'
  const turned = face.pose ? Math.abs(face.pose.yawDeg) > limits.maxYawDeg || Math.abs(face.pose.pitchDeg) > limits.maxPitchDeg : false
  return {
    centered: Math.abs(offsetX) <= limits.maxOffsetX && Math.abs(offsetY) <= limits.maxOffsetY,
    offsetX,
    offsetY,
    distance,
    distanceCm,
    turned,
  }
}

/** Mean luma (Rec. 601) of RGBA pixel data, 0 to 255. */
export function meanLuma(rgba: ArrayLike<number>): number | null {
  const n = Math.floor(rgba.length / 4)
  if (n === 0) return null
  let sum = 0
  for (let i = 0; i < n; i++) sum += 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]
  return sum / n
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
