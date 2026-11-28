// Stand-in: a 9-point dot sequence with no camera behind it. Replaced by the
// real calibration + 5-point validation; keep the props.

import { useEffect, useState } from 'react'
import type { CalibrationFlowProps } from './types.ts'

const POINTS = [0.1, 0.5, 0.9].flatMap((y) => [0.1, 0.5, 0.9].map((x) => ({ x, y })))

export function CalibrationFlow({ onDone }: CalibrationFlowProps) {
  const [i, setI] = useState(0)
  const started = useState(() => performance.now())[0]
  useEffect(() => {
    if (i >= POINTS.length) {
      onDone({
        provenance: 'simulado', startedAt: new Date().toISOString(), durationMs: performance.now() - started,
        estimator: 'mediapipe', accuracyDeg: 2.1, precisionDeg: 0.6, effectiveHz: 28, attempts: 1, passed: true,
      })
      return
    }
    const id = setTimeout(() => setI(i + 1), 700)
    return () => clearTimeout(id)
  }, [i, onDone, started])
  const p = POINTS[Math.min(i, POINTS.length - 1)]
  return (
    <div className="calibration-stage">
      <div className="calibration-dot" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} />
    </div>
  )
}
