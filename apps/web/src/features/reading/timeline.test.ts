import { describe, expect, it } from 'vitest'
import type { TextLayout } from '@dyssolution/gaze'
import {
  buildWordMap,
  clipSegments,
  eyeVoiceSpanMs,
  frameAt,
  gazeAt,
  gazeLineEntries,
  latestSpanMs,
  measuredRate,
  normalizeGaze,
  spanTracker,
  sylToWordPos,
  timeAtVoiced,
  totalVoicedMs,
  trackGaze,
  trackVoice,
  voiceLineEntries,
  voiceLineTimes,
  voicePosAt,
  voicePosFromEntries,
  voicedMsUntil,
  wordPosToLine,
  wordsPerMinute,
  type ReadingTrace,
  type TraceGaze,
} from './timeline.ts'

// Two lines of equal weight: 4 syllables each ("gato bola" = 2 + 2).
const LINES = ['gato bola', 'pato sapo']
const map = buildWordMap(LINES)

describe('word map', () => {
  it('counts syllables per word and line', () => {
    expect(map.totalSyllables).toBe(8)
    expect(map.lineFirstWord).toEqual([0, 2])
    expect(map.lineSylStart).toEqual([0, 4])
  })
  it('converts syllables to a fractional word position', () => {
    expect(sylToWordPos(map, 0)).toBe(0)
    expect(sylToWordPos(map, 1)).toBe(0.5)
    expect(sylToWordPos(map, 4)).toBe(2)
    expect(sylToWordPos(map, 99)).toBe(4)
    expect(wordPosToLine(map, 1.9)).toBe(0)
    expect(wordPosToLine(map, 2)).toBe(1)
    expect(wordPosToLine(map, 4)).toBe(1)
  })
})

describe('voice timing', () => {
  // Voice 1000-2000, pause, 3000-4000: 2000 ms voiced over a 3000 ms span.
  const segs = [
    { startMs: 1000, endMs: 2000 },
    { startMs: 3000, endMs: 4000 },
  ]
  it('sums voiced time', () => {
    expect(totalVoicedMs(segs)).toBe(2000)
    expect(voicedMsUntil(segs, 500)).toBe(0)
    expect(voicedMsUntil(segs, 1500)).toBe(500)
    expect(voicedMsUntil(segs, 2500)).toBe(1000)
    expect(voicedMsUntil(segs, 9999)).toBe(2000)
  })
  it('finds when a voiced amount is reached, giving the next onset at a pause', () => {
    expect(timeAtVoiced(segs, 0)).toBe(1000)
    expect(timeAtVoiced(segs, 500)).toBe(1500)
    expect(timeAtVoiced(segs, 1000)).toBe(3000)
    expect(timeAtVoiced([], 10)).toBeNull()
  })
  it('spreads voiced time over lines by syllables', () => {
    expect(voiceLineEntries(map, segs)).toEqual([1000, 3000])
    expect(voiceLineTimes(map, segs)).toEqual([2000, 1000])
  })
  it('moves a line entry to a nearby pause, and only within the window', () => {
    const near = [{ startMs: 0, endMs: 1200 }, { startMs: 1500, endMs: 2300 }]
    expect(voiceLineEntries(map, near, false)).toEqual([0, 1000])
    expect(voiceLineEntries(map, near)).toEqual([0, 1500])
    const far = [{ startMs: 0, endMs: 1000 }, { startMs: 2600, endMs: 3600 }]
    // Proportional entry 2600 is itself an onset; a pause 1600 ms away would not be used.
    expect(voiceLineEntries(map, far)).toEqual([0, 2600])
  })
  it('places the replayed voice by the (snapped) line entries', () => {
    const near = [{ startMs: 0, endMs: 1200 }, { startMs: 1500, endMs: 2300 }]
    const entries = voiceLineEntries(map, near)
    // Line 1 holds all 1200 ms voiced before the snapped entry at 1500.
    expect(voicePosFromEntries(map, near, entries, 600)).toBe(1)
    expect(voicePosFromEntries(map, near, entries, 1400)).toBe(2)
    expect(voicePosFromEntries(map, near, entries, 1900)).toBe(3)
    expect(voicePosFromEntries(map, near, entries, 9999)).toBe(4)
    expect(voicePosFromEntries(map, near, entries, -5)).toBe(0)
  })
  it('does not move the voice during a pause', () => {
    expect(voicePosAt(map, segs, 2000)).toBe(2)
    expect(voicePosAt(map, segs, 2900)).toBe(2)
    expect(voicePosAt(map, segs, 4000)).toBe(4)
  })
  it('uses a live rate when given one, capped at the end of the text', () => {
    // 4 syllables per second: after 500 ms voiced, 2 syllables = word 1.
    expect(voicePosAt(map, segs, 1500, 4)).toBe(1)
    expect(voicePosAt(map, segs, 9999, 100)).toBe(4)
  })
  it('measures the reader rate', () => {
    expect(measuredRate(map, segs)).toBe(4)
    expect(measuredRate(map, [{ startMs: 0, endMs: 500 }])).toBeNull()
  })
  it('computes words per minute over the reading span', () => {
    // 4 words in 3 s = 80 wpm.
    expect(wordsPerMinute(4, segs)).toBe(80)
    expect(wordsPerMinute(4, [])).toBeNull()
    expect(wordsPerMinute(4, [{ startMs: 0, endMs: 400 }])).toBeNull()
  })
  it('clips and shifts segments to a text window', () => {
    expect(clipSegments(segs, 1500, 3500)).toEqual([
      { startMs: 0, endMs: 500 },
      { startMs: 1500, endMs: 2000 },
    ])
  })
})

describe('gaze and eye-voice span', () => {
  const g = (t: number, line: number | null): TraceGaze => ({ t, line, fx: 0.5, fy: 0.5 })
  it('takes the first time each line was reached and ignores going back', () => {
    const gaze = [g(0, null), g(100, 0), g(900, 1), g(950, 0), g(1800, 2)]
    expect(gazeLineEntries(gaze, 3)).toEqual([100, 900, 1800])
  })
  it('fills skipped lines with the time of the jump', () => {
    expect(gazeLineEntries([g(100, 0), g(500, 2)], 3)).toEqual([100, 500, 500])
    expect(gazeLineEntries([g(100, 0)], 3)).toEqual([100, null, null])
  })
  it('is the median lag of the voice behind the eyes, leaving out line 1', () => {
    expect(eyeVoiceSpanMs([0, 1000, 2000, 3000], [900, 1700, 2900, 3600])).toBe(700)
    expect(eyeVoiceSpanMs([0, 1000], [500, null])).toBeNull()
    expect(eyeVoiceSpanMs([0], [400])).toBe(400)
  })
  it('tracks the live span on the latest line both reached', () => {
    const s = spanTracker(3)
    trackGaze(s, 100, 0)
    trackVoice(s, 600, 0)
    expect(latestSpanMs(s)).toBeNull()
    trackGaze(s, 1000, 1)
    expect(latestSpanMs(s)).toBeNull()
    trackVoice(s, 1800, 1)
    expect(latestSpanMs(s)).toBe(800)
    trackGaze(s, 1100, null)
    expect(s.gazeEntries).toEqual([100, 1000, null])
    // The live voice estimate running ahead of the eyes is not shown as a span.
    trackVoice(s, 1900, 2)
    trackGaze(s, 2500, 2)
    expect(latestSpanMs(s)).toBeNull()
  })
})

describe('normalizeGaze', () => {
  const layout: TextLayout = {
    lines: [
      { index: 0, left: 10, right: 210, top: 0, bottom: 50, centerY: 25 },
      { index: 1, left: 10, right: 190, top: 50, bottom: 100, centerY: 75 },
    ],
    words: [],
  }
  it('maps block pixels to 0-1 over the text extent', () => {
    expect(normalizeGaze({ t: 1.4, x: 110, y: 50, line: 0 }, layout, { width: 220, height: 100 })).toEqual({ t: 1, line: 0, fx: 0.5, fy: 0.5 })
    expect(normalizeGaze({ t: 0, x: null, y: null, line: null }, layout, { width: 220, height: 100 }).fx).toBeNull()
  })
})

describe('playback frames', () => {
  const trace: ReadingTrace = {
    textId: 't', lines: LINES, kind: 'oral', durationMs: 5000,
    gaze: [{ t: 0, line: 0, fx: 0, fy: 0.2 }, { t: 100, line: 0, fx: 0.1, fy: 0.2 }, { t: 1000, line: 1, fx: 0, fy: 0.7 }],
    voice: [{ startMs: 1000, endMs: 2000 }, { startMs: 3000, endMs: 4000 }],
    gazeProvenance: 'simulado', voiceProvenance: 'simulado', prerecorded: true,
  }
  it('finds the latest gaze sample and drops stale ones', () => {
    expect(gazeAt(trace.gaze!, 150)?.t).toBe(100)
    expect(gazeAt(trace.gaze!, 600)).toBeNull()
    expect(gazeAt(trace.gaze!, -1)).toBeNull()
  })
  it('gives voice state and position at a time', () => {
    expect(frameAt(trace, map, 1500).voice).toEqual({ speaking: true, pos: 1 })
    expect(frameAt(trace, map, 2500).voice).toEqual({ speaking: false, pos: 2 })
    expect(frameAt({ ...trace, voice: null }, map, 1500).voice).toBeNull()
  })
})
