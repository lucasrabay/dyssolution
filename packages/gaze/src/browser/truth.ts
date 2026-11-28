// Where the stimulus currently is (calibration dot, moving target, or the
// simulated reader in test mode). Only the test-mode synthetic provider reads
// this; real providers never see it.

import type { Point } from '../types.ts'

interface Entry {
  t: number
  target: Point | null
}

const HISTORY_MS = 5000
const history: Entry[] = []

export function setTruthTarget(target: Point | null): void {
  const t = performance.now()
  history.push({ t, target })
  while (history.length > 1 && history[1].t < t - HISTORY_MS) history.shift()
}

/** The target that was on screen at time `t`, or null if there was none. */
export function truthAt(t: number): Point | null {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].t <= t) return history[i].target
  }
  return null
}
