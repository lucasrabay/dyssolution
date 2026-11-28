// Shell: providers, the current step, the persistent footer (privacy badge,
// claims footer on operator screens) and the hidden demo shortcuts:
//   Shift+D  load the pre-recorded demo record and show the result
//   #/observer  the observer view for a second window ("Modo apresentação")

import { useEffect, useState } from 'react'
import { useClaims } from '../i18n/claims.ts'
import { LangProvider } from '../i18n/index.tsx'
import { ObserverWindow } from '../features/reading/index.ts'
import { DEMO_RECORD, PrivacyBadge } from '../features/results/index.ts'
import { releaseGaze } from '../features/session/index.ts'
import { useAgeSkin } from '../ui/age.ts'
import { useBrandSwitcher } from '../ui/brands/index.tsx'
import { FlowProvider, SURFACE, useFlow } from './flow.tsx'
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

  const operator = SURFACE[step] === 'operator'
  return (
    <div className="app" data-surface={SURFACE[step]} data-step={step}>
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
