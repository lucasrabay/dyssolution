// Public face of the session feature (core pair). Other features import only
// from this file. The components run the camera and the estimators of
// `@dyssolution/gaze/browser` (MediaPipe, and WebGazer when registered) and
// the calibration, and return the records of the session contract
// (`@dyssolution/gaze`, contract.ts): a ReadingRecord per reading, a
// SessionRecord for the session. With `?sim=1` they run the package's
// simulated estimator and say so ('simulado').

export type {
  LiveGaze,
  VoiceSource,
  ReadingInfo,
  TextReadingProps,
  ReadingSessionProps,
  CalibrationFlowProps,
  CalibrationFailure,
  EnvironmentCheckProps,
} from './types.ts'
/** A request in, a record out: the contract's component. */
export { ReadingSession } from './ReadingSession.tsx'
/** One text read once, for an app that puts its own screens around each reading. */
export { TextReading } from './TextReading.tsx'
export { CalibrationFlow } from './CalibrationFlow.tsx'
export { EnvironmentCheck } from './EnvironmentCheck.tsx'
export { ReadingDone } from './ReadingDone.tsx'
/** Camera off + calibration and readings forgotten: call when the assessment ends or restarts. */
export { releaseGaze, gazeReady, simForced, currentCalibration, type GazeCalibration } from './engine.ts'
/** The record of the session so far, and the screen width measured during onboarding. */
export { sessionRecord, lastSessionRecord, currentCheck, setScreenWidthCm } from './engine.ts'
