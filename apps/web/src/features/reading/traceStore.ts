// Traces of the texts read in this session, for the replay on the result
// screen. In memory only: gone on reload, never stored or sent
// (docs/privacy.md: raw samples stay in memory for the length of the session).

import type { ReadingTrace } from './timeline.ts'

const traces = new Map<string, ReadingTrace>()

export function rememberTrace(trace: ReadingTrace): void {
  traces.set(trace.textId, trace)
}

export function getReadingTrace(textId: string): ReadingTrace | null {
  return traces.get(textId) ?? null
}

export function forgetTraces(): void {
  traces.clear()
}
