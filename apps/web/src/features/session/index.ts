// Public face of the session feature (core pair). Other features import only
// from this file. The components run the real camera, the MediaPipe estimator
// and the calibration; with no calibrated estimator, or `?sim=1`, they play
// simulated gaze and say so ('simulado').

export type { LiveGaze, ReadingSessionProps, CalibrationFlowProps, EnvironmentCheckProps } from './types.ts'
export { ReadingSession } from './ReadingSession.tsx'
export { CalibrationFlow } from './CalibrationFlow.tsx'
export { EnvironmentCheck } from './EnvironmentCheck.tsx'
/** Camera off + calibration forgotten: call when the assessment ends or restarts. */
export { releaseGaze, gazeReady, simForced, currentCalibration, type GazeCalibration } from './engine.ts'
