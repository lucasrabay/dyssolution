// Which providers exist and how to create them.

import { TEST_MODE, type ProviderId } from './config.ts'
import { MediaPipeProvider } from './MediaPipeProvider.ts'
import type { AppGazeProvider } from './provider.ts'
import { SyntheticProvider } from './SyntheticProvider.ts'

type ProviderFactory = () => AppGazeProvider

const factories = new Map<ProviderId, ProviderFactory>([
  ['mediapipe', () => new MediaPipeProvider()],
  ['synthetic', () => new SyntheticProvider()],
])

/** Display order, as in the prototype. */
const ORDER: ProviderId[] = ['webgazer', 'mediapipe', 'synthetic']

/**
 * Adds a provider that lives outside this package. WebGazer registers itself
 * this way from packages/gaze-webgazer (docs/decisions/0002).
 */
export function registerProvider(id: ProviderId, create: ProviderFactory): void {
  factories.set(id, create)
}

/** Providers a session can run, in display order. The synthetic one only in test mode. */
export function availableProviders(): ProviderId[] {
  return ORDER.filter((id) => factories.has(id) && (id !== 'synthetic' || TEST_MODE))
}

export function createProvider(id: ProviderId): AppGazeProvider {
  const create = factories.get(id)
  if (!create) throw new Error(`gaze provider "${id}" is not registered`)
  return create()
}
