import { describe, expect, it } from 'vitest'
import type { Fixation, GazeSample } from '../types.ts'
import { assignFixationLines, assignLine, linePitchPx } from './lines.ts'
import { buildSaccades, readingMetrics, samplingStats } from './metrics.ts'
import { makeGridLayout } from './synthetic.ts'

// 3 lines, centres at y = 133, 199, 265; each line spans x = 100..700.
const LAYOUT = makeGridLayout({ nLines: 3, wordsPerLine: 5, left: 100, top: 100, wordWidth: 100, wordGap: 25, linePitch: 66 })
const SACCADE_PARAMS = { regressionMinPx: 44, returnSweepMinFraction: 0.4 }

function fix(index: number, x: number, y: number, line: number | null, duration = 200): Fixation {
  return { index, tStart: index * 250, tEnd: index * 250 + duration, duration, x, y, n: 6, line }
}

describe('line assignment', () => {
  it('reports the line pitch', () => {
    expect(linePitchPx(LAYOUT.lines)).toBe(66)
    expect(linePitchPx([])).toBeNull()
  })

  it('assigns to the nearest line centre', () => {
    expect(assignLine(133, LAYOUT.lines)).toBe(0)
    expect(assignLine(165, LAYOUT.lines)).toBe(0) // just above the midpoint between lines 0 and 1
    expect(assignLine(167, LAYOUT.lines)).toBe(1)
    expect(assignLine(270, LAYOUT.lines)).toBe(2)
  })

  it('returns null when the gaze is more than one line pitch off the text', () => {
    const [above, onText, below] = assignFixationLines(
      [fix(0, 300, 133 - 70, null), fix(1, 300, 199, null), fix(2, 300, 265 + 70, null)],
      LAYOUT.lines,
    )
    expect(above.line).toBeNull()
    expect(onText.line).toBe(1)
    expect(below.line).toBeNull()
  })
})

describe('buildSaccades', () => {
  it('classifies forward, regression, return sweep and other', () => {
    const fixations = [
      fix(0, 150, 133, 0),
      fix(1, 300, 133, 0), // forward
      fix(2, 180, 133, 0), // regression: 120 px to the left
      fix(3, 600, 133, 0), // forward
      fix(4, 160, 199, 1), // return sweep: next line, 440 px to the left
      fix(5, 140, 199, 1), // 20 px left is under the threshold: still forward
      fix(6, 500, 133, 0), // back up a line: other
      fix(7, 520, 400, null), // off the text: other
    ]
    const kinds = buildSaccades(fixations, LAYOUT.lines, SACCADE_PARAMS).map((s) => s.kind)
    expect(kinds).toEqual(['forward', 'regression', 'forward', 'return-sweep', 'forward', 'other', 'other'])
  })

  it('does not call a small leftward line change a return sweep', () => {
    // Next line, but only 100 px to the left of a 600 px line (needs 240 px).
    const saccades = buildSaccades([fix(0, 400, 133, 0), fix(1, 300, 199, 1)], LAYOUT.lines, SACCADE_PARAMS)
    expect(saccades[0].kind).toBe('other')
  })

  it('takes every move to the next line as a return sweep when lines come from counting sweeps', () => {
    // The line index only changed because a sweep was detected between the two
    // fixations, so their own distance (and height) does not matter.
    const params = { ...SACCADE_PARAMS, lineChangesAreSweeps: true }
    const fixations = [fix(0, 400, 300, 0), fix(1, 300, 290, 1), fix(2, 500, 310, 1), fix(3, 350, 305, 1), fix(4, 700, 300, 3)]
    const kinds = buildSaccades(fixations, LAYOUT.lines, params).map((s) => s.kind)
    expect(kinds).toEqual(['return-sweep', 'forward', 'regression', 'other']) // two lines at once is not a return sweep
  })

  it('records geometry and timing of each saccade', () => {
    const [s] = buildSaccades([fix(0, 150, 133, 0), fix(1, 300, 140, 0)], LAYOUT.lines, SACCADE_PARAMS)
    expect(s).toMatchObject({ from: 0, to: 1, dx: 150, dy: 7, tStart: 200, tEnd: 250 })
  })
})

describe('readingMetrics', () => {
  it('summarises fixations, saccade counts and dwell per line', () => {
    const fixations = [
      fix(0, 150, 133, 0, 100),
      fix(1, 300, 133, 0, 300),
      fix(2, 180, 133, 0, 200),
      fix(3, 160, 199, 1, 400),
      fix(4, 500, 500, null, 250),
    ]
    const saccades = buildSaccades(fixations, LAYOUT.lines, SACCADE_PARAMS)
    const m = readingMetrics(fixations, saccades, LAYOUT.lines.length)
    expect(m.fixationCount).toBe(5)
    expect(m.meanFixationMs).toBe(250)
    expect(m.medianFixationMs).toBe(250)
    expect(m.forwardCount).toBe(1)
    expect(m.regressionCount).toBe(1)
    expect(m.otherCount).toBe(2)
    expect(m.returnSweepCount).toBe(0)
    expect(m.dwellPerLineMs).toEqual([600, 400, 0])
    expect(m.unassignedFixations).toBe(1)
  })

  it('reports null durations when there are no fixations', () => {
    const m = readingMetrics([], [], 3)
    expect(m.fixationCount).toBe(0)
    expect(m.meanFixationMs).toBeNull()
    expect(m.dwellPerLineMs).toEqual([0, 0, 0])
  })
})

describe('samplingStats', () => {
  it('measures rate, interval, jitter and validity', () => {
    const samples: GazeSample[] = Array.from({ length: 31 }, (_, i) => ({ t: 1000 + i * 40, x: i < 3 ? null : 5, y: i < 3 ? null : 5 }))
    const s = samplingStats(samples)
    expect(s.nSamples).toBe(31)
    expect(s.nValid).toBe(28)
    expect(s.validPct).toBeCloseTo((100 * 28) / 31, 6)
    expect(s.durationMs).toBe(1200)
    expect(s.hz).toBeCloseTo(25, 6)
    expect(s.meanIsiMs).toBeCloseTo(40, 6)
    expect(s.jitterMs).toBeCloseTo(0, 6)
    expect(s.maxIsiMs).toBe(40)
  })

  it('reports jitter for irregular frames', () => {
    const times = [0, 30, 70, 100, 140, 170]
    const s = samplingStats(times.map((t) => ({ t, x: 1, y: 1 })))
    expect(s.meanIsiMs).toBeCloseTo(34, 6)
    expect(s.jitterMs).toBeGreaterThan(4)
    expect(s.maxIsiMs).toBe(40)
  })

  it('returns nulls for empty input', () => {
    const s = samplingStats([])
    expect(s.hz).toBeNull()
    expect(s.validPct).toBeNull()
    expect(s.meanIsiMs).toBeNull()
  })
})
