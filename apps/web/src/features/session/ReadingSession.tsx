// Stand-in: lays the text out with the fixed reading layout and plays simulated
// gaze (from @dyssolution/gaze/testing) while the reader reads. Replaced by the
// real session; keep the props.

import { CONTRACT_VERSION, type SessionRecord, type TextLayout } from '@dyssolution/gaze'
import { mulberry32, planReadingScanpath, plannedPositionAt } from '@dyssolution/gaze/testing'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Button } from '../../ui/components.tsx'
import type { ReadingSessionProps } from './types.ts'
import { measureLayout } from './layout.ts'

export function ReadingSession({ text, fontPx = 32, onLayout, onLiveGaze, onDone }: ReadingSessionProps) {
  const blockRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<TextLayout | null>(null)
  const startRef = useRef(performance.now())

  useLayoutEffect(() => {
    if (!blockRef.current) return
    const layout = measureLayout(blockRef.current)
    layoutRef.current = layout
    onLayout?.(layout, { width: blockRef.current.offsetWidth, height: blockRef.current.offsetHeight })
    startRef.current = performance.now()
  }, [text, fontPx, onLayout])

  useEffect(() => {
    const layout = layoutRef.current
    if (!layout || !onLiveGaze) return
    const plan = planReadingScanpath(layout, mulberry32(7), { fixationMs: [180, 320], saccadeMs: 30, regressionProb: 0.08 })
    let raf = 0
    const tick = () => {
      const t = performance.now() - startRef.current
      const p = plannedPositionAt(plan.fixations, t)
      const fix = plan.fixations.find((f) => t >= f.tStart && t < f.tEnd)
      onLiveGaze({ t, x: p ? p.x : null, y: p ? p.y : null, line: fix ? fix.line : null })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, onLiveGaze])

  const finish = () => {
    const readingMs = performance.now() - startRef.current
    const layout = layoutRef.current
    const lineCount = text.lines.length
    let measures: SessionRecord['measures'] = {
      fixationCount: 0, meanFixationMs: null, medianFixationMs: null, forwardCount: 0, regressionCount: 0,
      returnSweepCount: 0, otherCount: 0, unassignedFixations: 0, dwellPerLineMs: new Array(lineCount).fill(0),
    }
    if (layout) measures = { ...measures, dwellPerLineMs: layout.lines.map(() => readingMs / lineCount) }
    const record: SessionRecord = {
      contractVersion: CONTRACT_VERSION,
      textId: text.id,
      startedAt: new Date(Date.now() - readingMs).toISOString(),
      readingMs,
      quality: {
        estimator: 'mediapipe', samplesPerSecond: 30, validSamplePct: 100, accuracyDeg: null, correctLinePct: null,
        lineChangesDetected: lineCount - 1, lineChangesExpected: lineCount - 1,
      },
      measures,
    }
    onDone(record, { provenance: 'simulado', lineTimesMs: measures.dwellPerLineMs })
  }

  return (
    <div className="reading-stage">
      <div ref={blockRef} className="reading-text" style={{ fontSize: fontPx }}>
        {text.lines.map((line, i) => (
          <p key={i} className="reading-line" data-line={i}>
            {line.split(' ').map((w, j) => (
              <span key={j} className="reading-word" data-word>{w} </span>
            ))}
          </p>
        ))}
      </div>
      <Button onClick={finish} className="reading-done">Terminei</Button>
    </div>
  )
}
