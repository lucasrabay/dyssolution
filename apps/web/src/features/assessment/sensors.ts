// What each sensor mode turns on. Every screen asks these two questions
// instead of comparing mode names, so a new mode is one line here.
//
//   camera-voz  gaze and voice: the full measure
//   camera      gaze only, no microphone: for a noisy room, where other
//               voices would be taken for the reader's
//   voz         voice only, no camera
//   toque       neither (kept for when both the camera and the microphone fail)

import type { SensorMode } from './types.ts'

export function usesCamera(mode: SensorMode): boolean {
  return mode === 'camera-voz' || mode === 'camera'
}

export function usesMic(mode: SensorMode): boolean {
  return mode === 'camera-voz' || mode === 'voz'
}
