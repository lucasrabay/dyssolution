import type { AssessmentRecord } from '../assessment/types.ts'
import { useClaims } from '../../i18n/claims.ts'
import { Button, Screen } from '../../ui/components.tsx'

export function ParticipantEnd({ onContinue }: { onContinue: () => void }) {
  return <Screen title="Parabéns, você terminou!" actions={<Button onClick={onContinue}>Chamar o adulto</Button>} />
}
export function OperatorResult({ record, onRestart }: { record: AssessmentRecord; onRestart: () => void }) {
  const c = useClaims()
  return (
    <Screen title="Resultado" lead={c.notDiagnosis} actions={<Button onClick={onRestart}>Nova avaliação</Button>}>
      <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{JSON.stringify(record, null, 2)}</pre>
      <p>{c.footer}</p>
    </Screen>
  )
}
export function PrivacyBadge() {
  return <span className="tag">Processado neste aparelho</span>
}
