// What a result says, under decision 0007: either the reading could not be
// measured, or it is a list of the indicators found (possibly none). No level,
// no score: the scoring's internal level is used only for its quality gates.

import type { Feature, FeatureId, InconclusiveReason, Scored } from './scoring.ts'

/**
 * Measures that count as indicators, each compared with a written reference
 * (decision 0007: reading time by gaze, reading aloud; family history is not
 * collected in the current flow). Other measures appear in the report as
 * research measures, never as indicators.
 */
export const INDICATOR_IDS: readonly FeatureId[] = ['wcpm', 'silentWpm']

export type Outcome =
  | { kind: 'unmeasurable'; reasons: InconclusiveReason[] }
  | { kind: 'indicators'; indicators: Feature[] }
  | { kind: 'none' }

export function outcomeOf(scored: Scored): Outcome {
  if (scored.level === 'inconclusivo') return { kind: 'unmeasurable', reasons: scored.reasons }
  const indicators = scored.features.filter((f) => f.flagged && INDICATOR_IDS.includes(f.id))
  return indicators.length ? { kind: 'indicators', indicators } : { kind: 'none' }
}

/** Indicators that were measured at all, flagged or not: the denominator the report shows. */
export function measuredIndicators(scored: Scored): Feature[] {
  return scored.features.filter((f) => INDICATOR_IDS.includes(f.id))
}
