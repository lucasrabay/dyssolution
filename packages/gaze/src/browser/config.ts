// Defaults of the estimators. Like the pipeline defaults in ../config.ts, every
// number here came from dysdetect, the measurement prototype. This file reads
// the page address, so it belongs to the browser entry.

import type { EstimatorId } from '../contract.ts'

/**
 * `?test=1` exposes the synthetic provider. Used by the Playwright end-to-end
 * test; never needed for a real session.
 */
export const TEST_MODE =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('test') === '1'

/** The two real estimators, plus the simulated one that only exists in test mode. */
export type ProviderId = EstimatorId | 'synthetic'

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  webgazer: 'WebGazer',
  mediapipe: 'MediaPipe',
  synthetic: 'Sintético (teste)',
}

/** `?mp=cpu` forces MediaPipe's CPU delegate (useful on machines without a usable GPU). */
const FORCE_CPU =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('mp') === 'cpu'

export const MEDIAPIPE = {
  /** Preferred delegate; the provider falls back to CPU if the GPU one fails. */
  delegate: (FORCE_CPU ? 'CPU' : 'GPU') as 'GPU' | 'CPU',
  /** Ridge penalty on the scaled, centred features. */
  lambda: 1e-3,
  /** Blink when openness falls below this fraction of the calibration median. */
  blinkOpennessRatio: 0.45,
  /** Blink threshold (lid gap / eye width) before the first calibration. */
  blinkOpennessAbs: 0.12,
  /** 'eyes' drops the six head-pose features. */
  featureSet: 'eyes+head' as 'eyes+head' | 'eyes',
}

export const SYNTHETIC = {
  noisePx: 9,
  latencyMs: 110,
  blinkEveryMs: 4200,
  blinkMs: 140,
  seed: 20261127,
}
