// Public face of the reading feature: oral reading (voice + gaze), silent
// reading (gaze), the observer view on a second window, the replay, and the
// pre-recorded fallback.

export { OralReadingModule } from './OralReadingModule.tsx'
export { SilentReadingModule } from './SilentReadingModule.tsx'
export { ObserverWindow } from './ObserverWindow.tsx'
export { ReadingReplay, type ReadingReplayProps } from './ReadingReplay.tsx'
export { openObserverWindow } from './channel.ts'
export { playPrerecorded, loadPrerecorded, prerecordedOralResult, type PrerecordedPlayback } from './playPrerecorded.ts'
export { PrerecordedOverlay, InstantReplay } from './Playback.tsx'
export { getReadingTrace } from './traceStore.ts'
export type { ReadingTrace } from './timeline.ts'
