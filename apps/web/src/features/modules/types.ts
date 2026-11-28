import type { Setup } from '../assessment/types.ts'

export interface ModuleProps<R> {
  setup: Setup
  onDone: (result: R) => void
  /** Leave the module without a result (e.g. mic denied); the result screen says it was not measured. */
  onSkip: (reason: 'permission' | 'quality' | 'operator') => void
}
