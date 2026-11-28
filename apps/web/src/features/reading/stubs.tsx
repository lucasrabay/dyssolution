import type { OralReadingResult, SilentReadingResult } from '../assessment/types.ts'
import type { ModuleProps } from '../modules/types.ts'
import { Button, Screen } from '../../ui/components.tsx'

const base = () => ({ provenance: 'simulado' as const, startedAt: new Date().toISOString(), durationMs: 0 })

export function OralReadingModule({ onDone }: ModuleProps<OralReadingResult>) {
  return <Screen title="Leitura em voz alta" actions={<Button onClick={() => onDone({ ...base(), texts: [] })}>Continuar</Button>} />
}
export function SilentReadingModule({ onDone }: ModuleProps<SilentReadingResult>) {
  const text = { textId: 'stub', wordCount: 0, lineCount: 0, readingMs: 0, wcpm: null, errors: null, eyeVoiceSpanMs: null, lineTimesMs: [], session: null }
  return <Screen title="Leitura silenciosa" actions={<Button onClick={() => onDone({ ...base(), text, assignableLinePct: null })}>Continuar</Button>} />
}
/** Rendered at #/observer in a second window ("Modo apresentação"). */
export function ObserverWindow() {
  return <Screen title="Modo apresentação" lead="Aguardando a leitura…" />
}
