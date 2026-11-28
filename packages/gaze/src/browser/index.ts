/// <reference lib="dom" />
// Browser entry of the gaze package: camera, frame clock, the MediaPipe
// estimator and the per-person calibration. Import from
// '@dyssolution/gaze/browser'. Unlike the main entry this one needs the page,
// so the server must never import it.

export { acquireCamera, releaseCamera, currentCameraStream, cameraVideo, CameraError, type CameraErrorKind } from './camera.ts'
export { startFrameClock, type FrameCallback } from './frameClock.ts'
export { loadFaceLandmarker, DEFAULT_ASSETS, type LandmarkerAssets } from './faceLandmarker.ts'
export { MediaPipeGazeProvider, type GazeProvider, type FaceFrame } from './provider.ts'
export * from './features.ts'
export * from './gazeModel.ts'
export * from './online.ts'
export * from './quality.ts'
export * from './lineTimes.ts'
export * from './targets.ts'
