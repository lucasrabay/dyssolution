// The participant's last screen: a calm close, no scores ever. The same quiet
// check as the transitions between texts (no confetti: docs/ux/usability-review.md,
// item 7). The adult opens the result by holding the button, so a child's
// click does not (item 4).

import { HoldButton } from '../../ui/components.tsx'
import { useEndStrings } from './strings.ts'
import './results.css'

export function ParticipantEnd({ onContinue }: { onContinue: () => void }) {
  const s = useEndStrings()
  return (
    <section className="rs-end" aria-labelledby="rs-end-title">
      <div className="done-check rs-end-check" aria-hidden="true" />
      <h1 id="rs-end-title" className="rs-end-title">
        {s.title}
      </h1>
      <p className="rs-end-lead">{s.lead}</p>
      <p className="rs-end-call">{s.callAdult}</p>
      <HoldButton onDone={onContinue}>{s.adultButton}</HoldButton>
      <p className="rs-end-hold">{s.adultHold}</p>
    </section>
  )
}
