// Stand-in: reports a good environment without touching the camera. Replaced by
// the real check (face framing, light, effective frame rate, mic level).

import { Button, Screen } from '../../ui/components.tsx'
import type { EnvironmentCheckProps } from './types.ts'

export function EnvironmentCheck({ onDone }: EnvironmentCheckProps) {
  return (
    <Screen title="Vamos preparar a câmera e o microfone">
      <Button
        onClick={() =>
          onDone({
            provenance: 'simulado', startedAt: new Date().toISOString(), durationMs: 0,
            cameraOk: true, effectiveHz: 28, lightOk: true, faceCentered: true, micOk: true, micLevelDb: -30,
          })
        }
      >
        Continuar
      </Button>
    </Screen>
  )
}
