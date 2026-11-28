// Importing this package adds WebGazer to the estimators a session can run.
// The app does it with one line, in apps/web/src/features/session/providers.ts.

import { registerProvider } from '@dyssolution/gaze/browser'
import { WebGazerProvider } from './WebGazerProvider.ts'

registerProvider('webgazer', () => new WebGazerProvider())

export { WebGazerProvider }
