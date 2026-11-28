// Operator setup: context, age band, sensor mode (and interface language in
// the header). The right-hand plan shows, live, what this sensor mode will and
// will not measure, so the operator knows before starting what the result
// will be able to say. Consent is a marked placeholder in the demo (TCLE/TALE,
// LGPD art. 14).

import { useState, type FormEvent } from 'react'
import type { AgeBand, CareContext, SensorMode, Setup } from '../assessment/types.ts'
import { usesCamera, usesMic } from '../assessment/sensors.ts'
import { defineStrings, fill, useLang, type Lang } from '../../i18n/index.tsx'
import { Badge, BrandMark, Button, ChoiceGroup, Icon, LangToggle, Screen, useBrand, useBrandStrings, type IconName } from '../../ui/components.tsx'
import './setup.css'

const useS = defineStrings('setup', {
  pt: {
    title: 'Nova avaliação',
    lead: 'Configure antes de entregar o aparelho à pessoa avaliada. O tempo estimado aparece ao lado.',
    context: 'Onde',
    clinica: 'Clínica',
    clinicaHint: 'Linguagem profissional e encaminhamento sugerido',
    escola: 'Escola',
    escolaHint: 'Inclui itens do professor (Lei 14.254/2021)',
    autoavaliacao: 'Autoavaliação',
    autoavaliacaoHint: 'Para adultos; o resultado aparece primeiro só para a pessoa',
    age: 'Faixa de idade',
    age69Hint: '3º e 4º ano, guiado por um adulto',
    age1017Hint: '5º ano ao ensino médio. Faz sozinho, com um adulto por perto',
    age18Hint: 'Faz sozinho',
    schoolYear: 'Ano escolar',
    schoolYearHint: 'Define os textos de leitura e a referência da série.',
    earlyYears: 'O 1º e o 2º ano ficam de fora: nessa idade, a dificuldade de leitura se confunde com a alfabetização.',
    secondary: 'Ensino médio',
    notGiven: 'Não sei',
    sensors: 'Sensores',
    sensorsHint: 'Se a câmera ou o microfone falharem, a avaliação continua com menos sensores e o resultado diz o que não foi medido.',
    camVoz: 'Câmera + voz',
    camVozHint: 'Olhar e voz durante a leitura. A medida completa.',
    recommended: 'Recomendado',
    voz: 'Só voz',
    vozHint: 'Sem câmera. Só o tempo e a voz da leitura.',
    camera: 'Só câmera',
    cameraHint: 'Só o olhar, sem microfone. Para lugares barulhentos, onde outras vozes atrapalhariam a captação.',
    toque: 'Só toque',
    toqueHint: 'Sem câmera nem microfone. Tarefas de toque e questionário.',
    planTitle: 'O que esta sessão mede',
    planMinutes: '≈ {n} min',
    planOperator: 'com a pessoa avaliada, mais o questionário preenchido pelo adulto',
    min: '{n} min',
    notMeasured: 'não medido',
    stepEnvironment: 'Verificação de câmera, luz e microfone',
    stepEnvironmentCamera: 'Verificação de câmera e luz',
    stepEnvironmentVoice: 'Verificação do microfone',
    stepEnvironmentTouch: 'Verificação do aparelho',
    stepCalibration: 'Calibração do olhar',
    stepPhonology: 'Consciência fonológica',
    stepRan: 'Nomeação rápida',
    stepLexical: 'Essa palavra existe?',
    stepOral: 'Leitura em voz alta, 3 textos',
    stepSilent: 'Leitura silenciosa',
    stepQuestionnaire: 'Questionário',
    privacyTitle: 'Processado neste aparelho',
    privacyBody: 'O vídeo e o olhar bruto nunca saem do aparelho nem são gravados. Funciona sem internet.',
    start: 'Começar avaliação',
    shortStart: 'Sessão curta de teste',
    shortHint: 'Para testar o aplicativo: um texto em voz alta e um em silêncio, só as primeiras telas. Não vale como resultado.',
    consentTitle: 'Consentimento',
    consentLead: 'Antes de qualquer avaliação real, esta etapa registra o consentimento do responsável e o assentimento da criança ou do adolescente.',
    consentReserved: 'Etapa reservada',
    consentSkipped: 'Pulada na demonstração',
    tcle: 'TCLE',
    tcleBody: 'Termo de Consentimento Livre e Esclarecido, assinado pelo responsável.',
    tale: 'TALE',
    taleBody: 'Termo de Assentimento, em linguagem que a criança ou o adolescente entende.',
    lgpd: 'LGPD, art. 14',
    lgpdBody: 'Dados de crianças e adolescentes: consentimento específico e em destaque de pelo menos um dos pais ou responsável.',
    consentNote: 'Nesta demonstração só participam adultos da equipe. Nenhum dado de criança é coletado sem aprovação de um comitê de ética em pesquisa (CEP).',
    next: 'Continuar (demonstração)',
  },
  en: {
    title: 'New assessment',
    lead: 'Set up before handing the device to the person being assessed. The estimated time is shown alongside.',
    context: 'Where',
    clinica: 'Clinic',
    clinicaHint: 'Professional wording and a suggested referral',
    escola: 'School',
    escolaHint: 'Includes teacher items (Brazilian Law 14.254/2021)',
    autoavaliacao: 'Self-assessment',
    autoavaliacaoHint: 'For adults; the result is shown to the person first',
    age: 'Age band',
    age69Hint: 'Grades 3 and 4, guided by an adult',
    age1017Hint: 'Grade 5 to secondary school. On their own, an adult nearby',
    age18Hint: 'On their own',
    schoolYear: 'School year',
    schoolYearHint: 'Sets the reading texts and the reference for the year.',
    earlyYears: 'Grades 1 and 2 are left out: at that age, reading difficulty is mixed up with learning to read.',
    secondary: 'Secondary school',
    notGiven: 'Not sure',
    sensors: 'Sensors',
    sensorsHint: 'If the camera or microphone fails, the assessment continues with fewer sensors and the result says what was not measured.',
    camVoz: 'Camera + voice',
    camVozHint: 'Gaze and voice while reading. The full measure.',
    recommended: 'Recommended',
    voz: 'Voice only',
    vozHint: 'No camera. Reading time and voice only.',
    camera: 'Camera only',
    cameraHint: 'Gaze only, no microphone. For noisy places, where other voices would get in the way.',
    toque: 'Touch only',
    toqueHint: 'No camera or microphone. Touch tasks and questionnaire.',
    planTitle: 'What this session measures',
    planMinutes: '≈ {n} min',
    planOperator: 'with the person being assessed, plus the questionnaire filled in by the adult',
    min: '{n} min',
    notMeasured: 'not measured',
    stepEnvironment: 'Camera, light and microphone check',
    stepEnvironmentCamera: 'Camera and light check',
    stepEnvironmentVoice: 'Microphone check',
    stepEnvironmentTouch: 'Device check',
    stepCalibration: 'Gaze calibration',
    stepPhonology: 'Phonological awareness',
    stepRan: 'Rapid naming',
    stepLexical: 'Is this a real word?',
    stepOral: 'Reading aloud, 3 texts',
    stepSilent: 'Silent reading',
    stepQuestionnaire: 'Questionnaire',
    privacyTitle: 'Processed on this device',
    privacyBody: 'Video and raw gaze never leave the device and are never recorded. Works offline.',
    start: 'Start assessment',
    shortStart: 'Short test session',
    shortHint: 'For trying the app out: one text aloud and one silent, the first screens only. It does not count as a result.',
    consentTitle: 'Consent',
    consentLead: 'Before any real assessment, this step records the guardian’s consent and the child’s or teenager’s assent.',
    consentReserved: 'Reserved step',
    consentSkipped: 'Skipped in the demo',
    tcle: 'Informed consent (TCLE)',
    tcleBody: 'Signed by the parent or guardian.',
    tale: 'Assent (TALE)',
    taleBody: 'In words the child or teenager understands.',
    lgpd: 'LGPD, art. 14',
    lgpdBody: 'Children’s and teenagers’ data: specific, prominent consent from at least one parent or guardian (Brazilian data protection law).',
    consentNote: 'In this demo only adult team members take part. No child data is collected without approval from a research ethics committee (CEP).',
    next: 'Continue (demo)',
  },
})

type Sensor = 'camera' | 'mic' | 'touch' | 'form'
const SENSOR_ICON: Record<Sensor, IconName> = { camera: 'camera', mic: 'mic', touch: 'touch', form: 'form' }

/**
 * The plan shown to the operator. Mirrors which steps the flow runs per sensor
 * mode (app/flow.tsx, NEEDS); features do not import the flow, so keep the two
 * in step. Minutes are design estimates for a child, not measurements.
 */
const PLAN: { key: 'stepCalibration' | 'stepPhonology' | 'stepRan' | 'stepLexical' | 'stepOral' | 'stepSilent'; min: number; sensors: Sensor[]; needs: 'camera' | 'mic' | null }[] = [
  { key: 'stepCalibration', min: 1.5, sensors: ['camera'], needs: 'camera' },
  { key: 'stepOral', min: 2.5, sensors: ['mic', 'camera'], needs: 'mic' },
  { key: 'stepSilent', min: 1, sensors: ['camera'], needs: 'camera' },
]

function runs(needs: 'camera' | 'mic' | null, mode: SensorMode): boolean {
  if (needs === 'camera') return usesCamera(mode)
  if (needs === 'mic') return usesMic(mode)
  return true
}

function available(sensor: Sensor, mode: SensorMode): boolean {
  if (sensor === 'camera') return usesCamera(mode)
  if (sensor === 'mic') return usesMic(mode)
  return true
}

/** The environment check line of the plan: what it checks in this mode. */
function environmentStep(mode: SensorMode): { key: 'stepEnvironment' | 'stepEnvironmentCamera' | 'stepEnvironmentVoice' | 'stepEnvironmentTouch'; sensors: Sensor[] } {
  const camera = usesCamera(mode)
  const mic = usesMic(mode)
  if (camera && mic) return { key: 'stepEnvironment', sensors: ['camera', 'mic'] }
  if (camera) return { key: 'stepEnvironmentCamera', sensors: ['camera'] }
  if (mic) return { key: 'stepEnvironmentVoice', sensors: ['mic'] }
  return { key: 'stepEnvironmentTouch', sensors: ['touch'] }
}

function minutes(n: number, lang: Lang): string {
  return lang === 'pt' ? String(n).replace('.', ',') : String(n)
}

/**
 * School years offered per band. 1º and 2º ano are left out: there, reading
 * difficulty is mostly not yet being literate (docs/decisions/0006-three-age-bands.md).
 * "Ensino médio" and "Não sei" give no year, and the 10-17 texts then follow.
 */
type SchoolYearChoice = 'none' | 'medio' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
const YEARS: Record<'6-9' | '10-17', SchoolYearChoice[]> = { '6-9': ['3', '4'], '10-17': ['5', '6', '7', '8', '9'] }

export function OperatorSetup({ onStart }: { onStart: (setup: Setup) => void }) {
  const s = useS()
  const tagline = useBrandStrings()[useBrand()]
  const [context, setContext] = useState<CareContext>('escola')
  const [ageBand, setAgeBand] = useState<AgeBand>('6-9')
  const [year, setYear] = useState<SchoolYearChoice>('none')
  const [sensorMode, setSensorMode] = useState<SensorMode>('camera-voz')
  const { lang } = useLang()

  const env = environmentStep(sensorMode)
  const envStep = { label: s[env.key], min: 0.5, sensors: env.sensors, on: true }
  const steps = [
    envStep,
    ...PLAN.map((p) => ({ label: s[p.key], min: p.min, sensors: p.sensors.filter((x) => available(x, sensorMode) || !runs(p.needs, sensorMode)), on: runs(p.needs, sensorMode) })),
  ]
  const total = steps.filter((x) => x.on).reduce((a, x) => a + x.min, 0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    start(false)
  }
  // The short session is `?short=1` (texts/short.ts), read by the reading steps
  // and the result. Each button sets or clears it, so a session is always the one
  // its button says, whatever the address was.
  const start = (short: boolean) => {
    const url = new URL(window.location.href)
    if (short) url.searchParams.set('short', '1')
    else url.searchParams.delete('short')
    window.history.replaceState(window.history.state, '', url)
    onStart({ context, ageBand, age: null, schoolYear: ageBand !== '18+' && year !== 'none' && year !== 'medio' ? Number(year) : null, sensorMode })
  }

  return (
    <div className="setup">
      <header className="setup-bar">
        <div className="setup-bar-brand">
          <BrandMark size={34} />
          <span className="setup-bar-tagline">{tagline}</span>
        </div>
        <LangToggle />
      </header>

      <form className="setup-grid" onSubmit={submit} aria-labelledby="setup-title">
        <div className="setup-form">
          <div className="setup-intro">
            <h1 id="setup-title" className="setup-title">{s.title}</h1>
            <p className="setup-lead">{s.lead}</p>
          </div>

          <ChoiceGroup
            label={s.sensors}
            description={s.sensorsHint}
            layout="cards"
            value={sensorMode}
            onChange={setSensorMode}
            options={[
              { id: 'camera-voz', label: s.camVoz, hint: s.camVozHint, icon: ['camera', 'mic'], badge: s.recommended },
              { id: 'camera', label: s.camera, hint: s.cameraHint, icon: 'camera' },
              { id: 'voz', label: s.voz, hint: s.vozHint, icon: 'mic' },
            ]}
          />

          <ChoiceGroup
            label={s.context}
            value={context}
            onChange={setContext}
            options={[
              { id: 'escola', label: s.escola, hint: s.escolaHint, icon: 'school' },
              { id: 'clinica', label: s.clinica, hint: s.clinicaHint, icon: 'clinic' },
              { id: 'autoavaliacao', label: s.autoavaliacao, hint: s.autoavaliacaoHint, icon: 'person' },
            ]}
          />

          <ChoiceGroup
            label={s.age}
            value={ageBand}
            onChange={(band) => {
              setAgeBand(band)
              setYear('none')
            }}
            options={[
              { id: '6-9', label: '8–9', hint: s.age69Hint },
              { id: '10-17', label: '10–17', hint: s.age1017Hint },
              { id: '18+', label: '18+', hint: s.age18Hint },
            ]}
          />

          {ageBand !== '18+' && (
            <ChoiceGroup
              label={s.schoolYear}
              description={ageBand === '6-9' ? `${s.schoolYearHint} ${s.earlyYears}` : s.schoolYearHint}
              layout="chips"
              value={year}
              onChange={setYear}
              options={[
                ...YEARS[ageBand].map((y) => ({ id: y, label: `${y}º` })),
                ...(ageBand === '10-17' ? [{ id: 'medio' as const, label: s.secondary }] : []),
                { id: 'none' as const, label: s.notGiven },
              ]}
            />
          )}
        </div>

        <aside className="setup-plan" aria-labelledby="setup-plan-title">
          <div className="setup-plan-card">
            <h2 id="setup-plan-title" className="setup-plan-title">{s.planTitle}</h2>
            <p className="setup-plan-total num">
              {fill(s.planMinutes, { n: minutes(total, lang) })}
              <span>{s.planOperator}</span>
            </p>
            <ol className="setup-steps">
              {steps.map((st) => (
                <li key={st.label} className="setup-step" data-on={st.on}>
                  <span className="setup-step-sensors" aria-hidden="true">
                    {st.sensors.map((x) => (
                      <Icon key={x} name={SENSOR_ICON[x]} size={16} />
                    ))}
                  </span>
                  <span className="setup-step-label">{st.label}</span>
                  <span className="setup-step-min num">{st.on ? fill(s.min, { n: minutes(st.min, lang) }) : s.notMeasured}</span>
                </li>
              ))}
              <li className="setup-step setup-step--operator" data-on="true">
                <span className="setup-step-sensors" aria-hidden="true">
                  <Icon name="form" size={16} />
                </span>
                <span className="setup-step-label">{s.stepQuestionnaire}</span>
                <span className="setup-step-min num">{fill(s.min, { n: 2 })}</span>
              </li>
            </ol>

            <div className="setup-privacy">
              <Icon name="lock" size={20} />
              <div>
                <strong>{s.privacyTitle}</strong>
                <p>{s.privacyBody}</p>
              </div>
            </div>

            <Button type="submit" size="lg" iconAfter="arrowRight" className="setup-start">
              {s.start}
            </Button>
            <div className="setup-short">
              <Button type="button" variant="secondary" className="setup-short-btn" onClick={() => start(true)}>
                {s.shortStart}
              </Button>
              <p className="setup-short-hint">{s.shortHint}</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  )
}

export function ConsentPlaceholder({ onDone }: { onDone: () => void }) {
  const s = useS()
  return (
    <Screen
      width="narrow"
      className="consent"
      title={s.consentTitle}
      lead={s.consentLead}
      actions={
        <Button onClick={onDone} iconAfter="arrowRight">
          {s.next}
        </Button>
      }
    >
      <div className="consent-placeholder">
        <div className="consent-flags">
          <Badge tone="neutral" icon="info">{s.consentReserved}</Badge>
          <span className="tag tag-simulated">{s.consentSkipped}</span>
        </div>
        <dl className="consent-list">
          <div>
            <dt>{s.tcle}</dt>
            <dd>{s.tcleBody}</dd>
          </div>
          <div>
            <dt>{s.tale}</dt>
            <dd>{s.taleBody}</dd>
          </div>
          <div>
            <dt>{s.lgpd}</dt>
            <dd>{s.lgpdBody}</dd>
          </div>
        </dl>
      </div>
      <p className="consent-note">{s.consentNote}</p>
    </Screen>
  )
}
