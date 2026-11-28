// The contract's component: a request in, a record out.
//
//   <ReadingSession request={request} onDone={(record) => …} />
//
// It calibrates if no estimator is calibrated yet, takes the reader through
// each reading of the request in order with a pause between them, and returns
// the session's record. It is a thin sequencer over TextReading: an app that
// wants its own screens around each reading (an observer window, a replay)
// mounts TextReading itself and asks the engine for `sessionRecord()`.

import type { ReadingRecord } from '@dyssolution/gaze'
import { useEffect, useRef, useState } from 'react'
import { Button, Screen } from '../../ui/components.tsx'
import { useEnterKey } from '../../ui/enter.ts'
import { CalibrationFlow } from './CalibrationFlow.tsx'
import { gazeReady, sessionRecord, setScreenWidthCm, simForced } from './engine.ts'
import { useSessionStrings } from './strings.ts'
import { TextReading } from './TextReading.tsx'
import type { ReadingSessionProps } from './types.ts'

type Step = { kind: 'calibrating' } | { kind: 'pause'; next: number } | { kind: 'reading'; index: number }

export function ReadingSession({ request, voice = null, onDone }: ReadingSessionProps) {
  const s = useSessionStrings()
  const readings = useRef<ReadingRecord[]>([])
  const done = useRef(onDone)
  done.current = onDone
  const [step, setStep] = useState<Step>(() => {
    // Before the calibration: it fixes the geometry its degrees are computed with.
    setScreenWidthCm(request.screenWidthCm)
    return gazeReady() ? { kind: 'reading', index: 0 } : { kind: 'calibrating' }
  })

  // Enter moves on from the pause, as from every other screen. Only a fresh
  // press does: the one that ended the reading may still be held down.
  useEnterKey(() => {
    if (step.kind === 'pause') setStep({ kind: 'reading', index: step.next })
  }, step.kind === 'pause')

  // A request with nothing to read is answered at once.
  const empty = request.readings.length === 0
  useEffect(() => {
    if (empty) done.current(sessionRecord([]), { provenance: simForced() ? 'simulado' : 'real' })
  }, [empty])
  if (empty) return null

  if (step.kind === 'calibrating') {
    // Passed or not, the readings go on: without a passed check their gaze says so.
    const start = () => setStep({ kind: 'reading', index: 0 })
    return <CalibrationFlow probe={request.readings[0].text} onDone={start} onFallback={start} />
  }

  if (step.kind === 'pause') {
    return (
      <Screen
        title={s.nextText}
        lead={s.nextTextLead}
        actions={<Button onClick={() => setStep({ kind: 'reading', index: step.next })}>{s.continue}</Button>}
      />
    )
  }

  const { index } = step
  const task = request.readings[index]
  return (
    <TextReading
      key={index}
      text={task.text}
      mode={task.mode}
      voice={voice}
      onDone={(reading, info) => {
        readings.current.push(reading)
        if (index + 1 < request.readings.length) setStep({ kind: 'pause', next: index + 1 })
        else done.current(sessionRecord(readings.current), info)
      }}
    />
  )
}
