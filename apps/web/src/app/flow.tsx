// The assessment flow: which steps run, in what order, and the record they fill.
// Steps are registered in ./steps.tsx; each feature owns its step components.

import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from 'react'
import type { AssessmentRecord, ModuleId, ModuleResults, SensorMode, Setup } from '../features/assessment/types.ts'
import { usesCamera, usesMic } from '../features/assessment/sensors.ts'

export type StepId =
  | 'setup'
  | 'consent'
  | 'environment'
  | 'calibration'
  | 'phonology'
  | 'ran'
  | 'lexical'
  | 'oralReading'
  | 'silentReading'
  | 'questionnaire'
  | 'participantEnd'
  | 'result'

// The product is the reading itself, followed by camera and voice (team
// decision 2026-11-28). The task modules ('phonology', 'ran', 'lexical',
// 'questionnaire') are built but left out; add them back here to run them.
export const STEP_ORDER: StepId[] = [
  'setup',
  'consent',
  'environment',
  'calibration',
  'oralReading',
  'silentReading',
  'participantEnd',
  'result',
]

/** Who looks at the screen during the step. Participants never see scores. */
export const SURFACE: Record<StepId, 'operator' | 'participant'> = {
  setup: 'operator',
  consent: 'operator',
  environment: 'participant',
  calibration: 'participant',
  phonology: 'participant',
  ran: 'participant',
  lexical: 'participant',
  oralReading: 'participant',
  silentReading: 'participant',
  questionnaire: 'operator',
  participantEnd: 'participant',
  result: 'operator',
}

/** Steps that need a sensor the mode does not have are skipped. */
const NEEDS: Partial<Record<StepId, { camera?: boolean; mic?: boolean }>> = {
  calibration: { camera: true },
  silentReading: { camera: true },
  ran: { mic: true },
  oralReading: { mic: true },
}

export function stepRuns(step: StepId, mode: SensorMode): boolean {
  const need = NEEDS[step]
  if (!need) return true
  if (need.camera && !usesCamera(mode)) return false
  if (need.mic && !usesMic(mode)) return false
  return true
}

export interface FlowState {
  step: StepId
  record: AssessmentRecord | null
}

type Action =
  | { type: 'start'; setup: Setup }
  | { type: 'goto'; step: StepId }
  | { type: 'result'; module: ModuleId; result: ModuleResults[ModuleId] }
  | { type: 'skip'; module: ModuleId; reason: AssessmentRecord['skipped'][ModuleId] }
  | { type: 'sensorMode'; mode: SensorMode }
  | { type: 'load'; record: AssessmentRecord; step: StepId }
  | { type: 'reset' }

function reduce(state: FlowState, action: Action): FlowState {
  switch (action.type) {
    case 'start':
      return { step: 'setup', record: { setup: action.setup, startedAt: new Date().toISOString(), modules: {}, skipped: {} } }
    case 'goto':
      return { ...state, step: action.step }
    case 'result':
      if (!state.record) return state
      return { ...state, record: { ...state.record, modules: { ...state.record.modules, [action.module]: action.result } } }
    case 'skip':
      if (!state.record) return state
      return { ...state, record: { ...state.record, skipped: { ...state.record.skipped, [action.module]: action.reason } } }
    case 'sensorMode':
      if (!state.record) return state
      return { ...state, record: { ...state.record, setup: { ...state.record.setup, sensorMode: action.mode } } }
    case 'load':
      return { step: action.step, record: action.record }
    case 'reset':
      return { step: 'setup', record: null }
  }
}

export interface Flow {
  state: FlowState
  /** Save the setup and move to the first step after it. */
  start: (setup: Setup) => void
  /** Store a module's result and move to the next step that runs. */
  complete: <M extends ModuleId>(module: M, result: ModuleResults[M]) => void
  /** Skip the current module and move on; the result says it was not measured. */
  skip: (module: ModuleId, reason: NonNullable<AssessmentRecord['skipped'][ModuleId]>) => void
  /** Fall back to a sensor mode with fewer sensors (e.g. "Continuar só com voz"). */
  downgrade: (mode: SensorMode) => void
  next: () => void
  goto: (step: StepId) => void
  /** Load a finished record (demo / pre-recorded) and jump to a step. */
  load: (record: AssessmentRecord, step?: StepId) => void
  reset: () => void
}

const FlowContext = createContext<Flow | null>(null)

export function nextStep(current: StepId, mode: SensorMode): StepId {
  const i = STEP_ORDER.indexOf(current)
  for (let j = i + 1; j < STEP_ORDER.length; j++) if (stepRuns(STEP_ORDER[j], mode)) return STEP_ORDER[j]
  return 'result'
}

export function FlowProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, { step: 'setup', record: null })
  const mode = state.record?.setup.sensorMode ?? 'camera-voz'

  const next = useCallback(() => dispatch({ type: 'goto', step: nextStep(state.step, mode) }), [state.step, mode])

  const flow = useMemo<Flow>(
    () => ({
      state,
      start: (setup) => {
        dispatch({ type: 'start', setup })
        dispatch({ type: 'goto', step: nextStep('setup', setup.sensorMode) })
      },
      complete: (module, result) => {
        dispatch({ type: 'result', module, result })
        next()
      },
      skip: (module, reason) => {
        dispatch({ type: 'skip', module, reason })
        next()
      },
      downgrade: (m) => dispatch({ type: 'sensorMode', mode: m }),
      next,
      goto: (step) => dispatch({ type: 'goto', step }),
      load: (record, step = 'result') => dispatch({ type: 'load', record, step }),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [state, next],
  )

  return <FlowContext.Provider value={flow}>{children}</FlowContext.Provider>
}

export function useFlow(): Flow {
  const flow = useContext(FlowContext)
  if (!flow) throw new Error('useFlow outside FlowProvider')
  return flow
}

/** The record of the running assessment. Steps after setup can rely on it. */
export function useRecord(): AssessmentRecord {
  const { state } = useFlow()
  if (!state.record) throw new Error('No assessment running')
  return state.record
}
