// Public face of the session feature (core pair). Other features import only
// from this file. The components run the camera and the estimators of
// `@dyssolution/gaze/browser` (MediaPipe, and WebGazer when registered) and
// the calibration; with `?sim=1` they run the package's simulated estimator,
// and with no calibrated estimator they play a planned scanpath. Both of those
// say so ('simulado').

export type { LiveGaze, ReadingSessionProps, CalibrationFlowProps, EnvironmentCheckProps } from './types.ts'
export { ReadingSession } from './ReadingSession.tsx'
export { CalibrationFlow } from './CalibrationFlow.tsx'
export { EnvironmentCheck } from './EnvironmentCheck.tsx'
export { ReadingDone } from './ReadingDone.tsx'
/** Camera off + calibration forgotten: call when the assessment ends or restarts. */
export { releaseGaze, gazeReady, simForced, currentCalibration, type GazeCalibration } from './engine.ts'
