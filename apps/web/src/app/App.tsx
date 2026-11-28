// Shell: providers, the current step, the persistent footer (privacy badge,
// claims footer on operator screens) and the hidden demo shortcuts:
//   Shift+D  load the pre-recorded demo record and show the result
//   #/observer  the observer view for a second window ("Modo apresentação")

import { useEffect, useState } from 'react'
import { isPlainEnter, primaryAction } from '../ui/enter.ts'
import { useClaims } from '../i18n/claims.ts'
import { LangProvider } from '../i18n/index.tsx'
import { ObserverWindow } from '../features/reading/index.ts'
import { DEMO_RECORD, PrivacyBadge } from '../features/results/index.ts'
import { releaseGaze } from '../features/session/index.ts'
import { useAgeSkin } from '../ui/age.ts'
import { useBrandSwitcher } from '../ui/brands/index.tsx'
import { ProgressSteps } from '../ui/components.tsx'
import { FlowProvider, STEP_ORDER, SURFACE, stepRuns, useFlow } from './flow.tsx'
import { renderStep } from './steps.tsx'

function useHash(): string {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return hash
}

function Assessment() {
  const flow = useFlow()
  const claims = useClaims()
  const step = flow.state.step
  useAgeSkin(flow.state.record?.setup)

  // The camera is only needed until the participant finishes.
  useEffect(() => {
    if (step === 'participantEnd' || step === 'result' || step === 'setup') releaseGaze()
  }, [step])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === 'D' || e.key === 'd') && !(e.target instanceof HTMLInputElement)) flow.load(DEMO_RECORD)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [flow])

  // Enter presses the screen's one primary button (ui/enter.ts).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isPlainEnter(e) || e.defaultPrevented) return
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || t.closest('input, textarea, select, button, a[href], [role="button"]'))) return
      const main = document.querySelector('.app-main')
      const button = main && primaryAction(main)
      if (!button) return
      e.preventDefault()
      button.click()
    }
    // On document, so it runs before the window listeners of the reading
    // screens; primaryAction() leaves those screens to handle Enter themselves.
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const operator = SURFACE[step] === 'operator'
  // Where the reader is in the session, on participant screens between tasks
  // (hidden over the reading text and the calibration dots by CSS).
  const mode = flow.state.record?.setup.sensorMode
  const tasks = mode ? STEP_ORDER.filter((s) => SURFACE[s] === 'participant' && s !== 'participantEnd' && stepRuns(s, mode)) : []
  const at = tasks.indexOf(step)
  return (
    <div className="app" data-surface={SURFACE[step]} data-step={step}>
      {at >= 0 && (
        <div className="app-progress">
          <ProgressSteps total={tasks.length} current={at} showCount />
        </div>
      )}
      <main className="app-main">{renderStep(step, flow)}</main>
      <footer className="app-footer">
        <PrivacyBadge />
        {operator && <span>{claims.footer}</span>}
      </footer>
    </div>
  )
}

export function App() {
  const hash = useHash()
  useBrandSwitcher()
  return (
    <LangProvider>
      {hash.startsWith('#/observer') ? (
        <ObserverWindow />
      ) : (
        <FlowProvider>
          <Assessment />
        </FlowProvider>
      )}
    </LangProvider>
  )
}
