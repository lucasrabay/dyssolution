// The participant's last screen: a calm celebration, no scores ever.
// The animation is decoration only; with prefers-reduced-motion the shapes
// simply appear in place.

import { Button } from '../../ui/components.tsx'
import { useEndStrings } from './strings.ts'
import './results.css'

const SPARKS = [
  { x: 18, y: 30, r: 7, d: 0 },
  { x: 82, y: 24, r: 9, d: 120 },
  { x: 12, y: 70, r: 6, d: 240 },
  { x: 88, y: 68, r: 7, d: 180 },
  { x: 30, y: 12, r: 5, d: 300 },
  { x: 70, y: 88, r: 6, d: 60 },
  { x: 50, y: 6, r: 4, d: 360 },
]

export function ParticipantEnd({ onContinue }: { onContinue: () => void }) {
  const s = useEndStrings()
  return (
    <section className="rs-end" aria-labelledby="rs-end-title">
      <svg className="rs-end-art" viewBox="0 0 100 100" aria-hidden="true">
        {SPARKS.map((p, i) => (
          <circle key={i} className="rs-end-spark" cx={p.x} cy={p.y} r={p.r / 2} style={{ animationDelay: `${p.d}ms` }} />
        ))}
        <g className="rs-end-star">
          <circle cx="50" cy="50" r="27" className="rs-end-disc" />
          <path d="M50 32l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L50 59.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z" className="rs-end-shape" />
        </g>
      </svg>
      <h1 id="rs-end-title" className="rs-end-title">
        {s.title}
      </h1>
      <p className="rs-end-lead">{s.lead}</p>
      <p className="rs-end-call">{s.callAdult}</p>
      <Button variant="secondary" onClick={onContinue}>
        {s.adultButton}
      </Button>
    </section>
  )
}
