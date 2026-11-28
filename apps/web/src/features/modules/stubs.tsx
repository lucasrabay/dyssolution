import type { LexicalResult, PhonologyResult, QuestionnaireResult, RanResult } from '../assessment/types.ts'
import { Button, Screen } from '../../ui/components.tsx'
import type { ModuleProps } from './types.ts'

const base = () => ({ provenance: 'simulado' as const, startedAt: new Date().toISOString(), durationMs: 0 })

function Stub({ title, onDone }: { title: string; onDone: () => void }) {
  return <Screen title={title} actions={<Button onClick={onDone}>Continuar</Button>} />
}

export function PhonologyModule({ onDone }: ModuleProps<PhonologyResult>) {
  return <Stub title="Consciência fonológica" onDone={() => onDone({ ...base(), trials: [] })} />
}
export function RanModule({ onDone }: ModuleProps<RanResult>) {
  return <Stub title="Nomeação rápida" onDone={() => onDone({ ...base(), kind: 'cores', itemCount: 0, totalMs: null, longPauses: 0, segments: [] })} />
}
export function LexicalModule({ onDone }: ModuleProps<LexicalResult>) {
  return <Stub title="Essa palavra existe?" onDone={() => onDone({ ...base(), trials: [] })} />
}
export function QuestionnaireModule({ onDone, setup }: ModuleProps<QuestionnaireResult>) {
  return (
    <Stub
      title="Questionário"
      onDone={() =>
        onDone({
          ...base(), respondent: setup.ageBand === '18+' ? 'proprio' : 'responsavel', arhq: [], teacher: null,
          wearsGlasses: null, eyeExamLastYear: null, literacyLanguage: 'pt-BR', familyHistory: null,
        })
      }
    />
  )
}
