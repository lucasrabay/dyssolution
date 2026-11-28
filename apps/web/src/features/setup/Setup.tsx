// Operator setup: context, age band, language and sensor mode. Consent is a
// marked placeholder in the demo (TCLE/TALE, LGPD art. 14).

import { useState } from 'react'
import type { AgeBand, CareContext, SensorMode, Setup } from '../assessment/types.ts'
import { defineStrings, useLang } from '../../i18n/index.tsx'
import { Button, Card, Screen } from '../../ui/components.tsx'

const useS = defineStrings('setup', {
  pt: {
    title: 'Nova avaliação', lead: 'Configure antes de entregar o aparelho à pessoa avaliada.',
    context: 'Onde', clinica: 'Clínica', escola: 'Escola', autoavaliacao: 'Autoavaliação',
    age: 'Faixa de idade', sensors: 'Sensores', camVoz: 'Câmera + voz', camVozHint: 'Recomendado',
    voz: 'Só voz', toque: 'Só toque', lang: 'Idioma da interface', start: 'Começar',
    consentTitle: 'Consentimento', consentBody: 'Etapa reservada: TCLE/TALE e LGPD art. 14. Pulada na demonstração.', next: 'Continuar',
  },
  en: {
    title: 'New assessment', lead: 'Set up before handing the device to the person being assessed.',
    context: 'Where', clinica: 'Clinic', escola: 'School', autoavaliacao: 'Self-assessment',
    age: 'Age band', sensors: 'Sensors', camVoz: 'Camera + voice', camVozHint: 'Recommended',
    voz: 'Voice only', toque: 'Touch only', lang: 'Interface language', start: 'Start',
    consentTitle: 'Consent', consentBody: 'Reserved step: informed consent and assent (LGPD art. 14). Skipped in the demo.', next: 'Continue',
  },
})

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string; hint?: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <label key={o.id} className={`choice-option ${value === o.id ? 'is-on' : ''}`}>
            <input type="radio" checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
            {o.hint && <small>{o.hint}</small>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function OperatorSetup({ onStart }: { onStart: (setup: Setup) => void }) {
  const s = useS()
  const { lang, setLang } = useLang()
  const [context, setContext] = useState<CareContext>('escola')
  const [ageBand, setAgeBand] = useState<AgeBand>('6-9')
  const [sensorMode, setSensorMode] = useState<SensorMode>('camera-voz')
  return (
    <Screen title={s.title} lead={s.lead} actions={<Button onClick={() => onStart({ context, ageBand, age: null, schoolYear: null, sensorMode })}>{s.start}</Button>}>
      <Card>
        <Choice label={s.context} value={context} onChange={setContext} options={[{ id: 'clinica', label: s.clinica }, { id: 'escola', label: s.escola }, { id: 'autoavaliacao', label: s.autoavaliacao }]} />
        <Choice label={s.age} value={ageBand} onChange={setAgeBand} options={[{ id: '6-9', label: '6–9' }, { id: '10-17', label: '10–17' }, { id: '18+', label: '18+' }]} />
        <Choice label={s.sensors} value={sensorMode} onChange={setSensorMode} options={[{ id: 'camera-voz', label: s.camVoz, hint: s.camVozHint }, { id: 'voz', label: s.voz }, { id: 'toque', label: s.toque }]} />
        <Choice label={s.lang} value={lang} onChange={setLang} options={[{ id: 'pt', label: 'Português' }, { id: 'en', label: 'English' }]} />
      </Card>
    </Screen>
  )
}

export function ConsentPlaceholder({ onDone }: { onDone: () => void }) {
  const s = useS()
  return <Screen title={s.consentTitle} lead={s.consentBody} actions={<Button onClick={onDone}>{s.next}</Button>} />
}
