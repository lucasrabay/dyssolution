// Public face of the results feature: the participant's end screen, the
// operator's result and report, the privacy badge and panel, and demo records.

export { ParticipantEnd } from './ParticipantEnd.tsx'
export { OperatorResult, type OperatorResultProps } from './OperatorResult.tsx'
export { PrivacyBadge } from './PrivacyBadge.tsx'
export { DEMO_RECORD, DEMO_RECORD_LOW, DEMO_RECORD_INCONCLUSIVE } from './demo.ts'
export { scoreRecord, voiceOnlyPossible, type Scored, type Level, type Profile, type Feature } from './scoring.ts'
export { buildPayload, summaryText, type ReportPayload } from './summary.ts'
export { saveCalibrationFailure } from './sessionFile.ts'
