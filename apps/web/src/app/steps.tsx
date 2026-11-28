// Maps each step of the flow to the feature that owns it. Features never
// import the flow; this file wires their callbacks to it.

import type { ReactElement } from 'react'
import { usesCamera, usesMic } from '../features/assessment/sensors.ts'
import { CalibrationFlow, EnvironmentCheck } from '../features/session/index.ts'
import { LexicalModule, PhonologyModule, QuestionnaireModule, RanModule } from '../features/modules/index.ts'
import { OralReadingModule, SilentReadingModule } from '../features/reading/index.ts'
import { OperatorResult, ParticipantEnd, saveCalibrationFailure } from '../features/results/index.ts'
import { ConsentPlaceholder, OperatorSetup } from '../features/setup/index.ts'
import { pickTexts } from '../features/texts/index.ts'
import type { Flow, StepId } from './flow.tsx'

export function renderStep(step: StepId, flow: Flow): ReactElement {
  const record = flow.state.record
  if (step === 'setup' || !record) return <OperatorSetup onStart={flow.start} />
  const setup = record.setup
  const skip = (module: Parameters<Flow['skip']>[0]) => (reason: 'permission' | 'quality' | 'operator') => flow.skip(module, reason)
  switch (step) {
    case 'consent':
      return <ConsentPlaceholder onDone={flow.next} />
    case 'environment':
      return (
        <EnvironmentCheck
          needsCamera={usesCamera(setup.sensorMode)}
          needsMic={usesMic(setup.sensorMode)}
          onDone={(r) => flow.complete('environment', r)}
          onFallback={(mode) => {
            flow.downgrade(mode)
            flow.skip('environment', 'permission')
          }}
          onUseCameraOnly={() => flow.downgrade('camera')}
        />
      )
    case 'calibration':
      return (
        <CalibrationFlow
          // The dot check runs on lines as wide as the ones this reader gets.
          probe={pickTexts(setup).silent.screens[0]}
          onDone={(r) => flow.complete('calibration', r)}
          onFallback={() => {
            flow.downgrade('voz')
            flow.skip('calibration', 'quality')
          }}
          onFailed={(rounds) => saveCalibrationFailure(record, rounds)}
        />
      )
    case 'phonology':
      return <PhonologyModule setup={setup} onDone={(r) => flow.complete('phonology', r)} onSkip={skip('phonology')} />
    case 'ran':
      return <RanModule setup={setup} onDone={(r) => flow.complete('ran', r)} onSkip={skip('ran')} />
    case 'lexical':
      return <LexicalModule setup={setup} onDone={(r) => flow.complete('lexical', r)} onSkip={skip('lexical')} />
    case 'oralReading':
      return <OralReadingModule setup={setup} onDone={(r) => flow.complete('oralReading', r)} onSkip={skip('oralReading')} />
    case 'silentReading':
      return <SilentReadingModule setup={setup} onDone={(r) => flow.complete('silentReading', r)} onSkip={skip('silentReading')} />
    case 'questionnaire':
      return <QuestionnaireModule setup={setup} onDone={(r) => flow.complete('questionnaire', r)} onSkip={skip('questionnaire')} />
    case 'participantEnd':
      return <ParticipantEnd onContinue={flow.next} />
    case 'result':
      return <OperatorResult record={record} onRestart={flow.reset} />
  }
}
