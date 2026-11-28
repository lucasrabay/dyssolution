// The report currently on screen, kept in memory so the privacy panel can
// show exactly what it holds. Nothing here is stored or sent anywhere.

import { useSyncExternalStore } from 'react'
import type { ReportPayload } from './summary.ts'

export interface PublishedReport {
  payload: ReportPayload
  /** The exact text inside the QR code. */
  text: string
}

let current: PublishedReport | null = null
const listeners = new Set<() => void>()

export function publishReport(report: PublishedReport | null): void {
  current = report
  for (const l of listeners) l()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useReport(): PublishedReport | null {
  return useSyncExternalStore(subscribe, () => current, () => null)
}
