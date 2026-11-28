// Public face of the session feature (core pair). Other features import only
// from this file. The components here start as stand-ins on simulated gaze and
// are replaced by the real camera, estimator and calibration, with the same props.

export type { LiveGaze, ReadingSessionProps, CalibrationFlowProps, EnvironmentCheckProps } from './types.ts'
export { ReadingSession } from './ReadingSession.tsx'
export { CalibrationFlow } from './CalibrationFlow.tsx'
export { EnvironmentCheck } from './EnvironmentCheck.tsx'
