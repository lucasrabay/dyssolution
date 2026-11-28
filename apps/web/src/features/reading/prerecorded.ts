// The pre-recorded demo session: synthetic gaze and voice for the three oral
// texts of the 3º ano set (first screen of each, ordinary case, as for an 8-year-old), so the demo
// survives a live failure. No real person's data: the gaze comes from the
// simulated scanpath of @dyssolution/gaze/testing, sampled like a 30 Hz webcam
// with noise and dropouts, and run through the real analysis pipeline; the
// voice follows the eyes at a plausible eye-voice span.
//
// The app loads /demo/prerecorded-session.json and falls back to building the
// same session here if the file is missing. To regenerate the file (it is
// deterministic), from the repository root:
//
//   node -e "import('./apps/web/src/features/reading/prerecorded.ts').then(m => process.stdout.write(JSON.stringify(m.buildPrerecorded())))" > apps/web/public/demo/prerecorded-session.json

import {
  DEFAULT_PIPELINE,
  analyzeRecording,
  gazeResult,
  wordCount,
  wordsPerMinute,
  type GazeSample,
  type LineBox,
  type ReadingRecord,
  type ScreenGeometry,
  type TextLayout,
  type WordBox,
} from '@dyssolution/gaze'
import { gaussian, mulberry32, planReadingScanpath, sampleScanpath, type PlannedFixation } from '@dyssolution/gaze/testing'
import { READING_TEXTS, countSyllables } from '../texts/index.ts'
import { normalizeGaze, type ReadingTrace, type TraceGaze, type VoiceSegment } from './timeline.ts'

/** /2: each text's `session` is the session contract's ReadingRecord (version 1), and the start time is the session's. */
export const PRERECORDED_FORMAT = 'dyssolution.prerecorded/2'

export interface PrerecordedSession {
  format: typeof PRERECORDED_FORMAT
  provenance: 'simulado'
  note: string
  /** ISO 8601 time the simulated session is said to have started. */
  startedAt: string
  setup: { ageBand: '6-9'; age: number }
  texts: { trace: ReadingTrace; session: ReadingRecord }[]
}

const FONT_PX = 32
const CHAR_PX = FONT_PX * 0.6
const LINE_PITCH = FONT_PX * 2.6
/** A typical laptop at arm's length, for the pipeline's degree thresholds. */
const GEOMETRY: ScreenGeometry = { screenWidthCm: 30, screenWidthPx: 1440, distanceCm: 60 }

/** Word and line boxes from character counts: a stand-in for a measured DOM layout. */
export function syntheticLayout(lines: readonly string[]): { layout: TextLayout; block: { width: number; height: number } } {
  const words: WordBox[] = []
  const boxes: LineBox[] = []
  lines.forEach((line, li) => {
    const top = li * LINE_PITCH
    const centerY = top + LINE_PITCH / 2
    let x = 0
    for (const w of line.split(' ').filter(Boolean)) {
      const width = w.length * CHAR_PX
      words.push({ index: words.length, line: li, text: w, left: x, right: x + width, top: centerY - FONT_PX / 2, bottom: centerY + FONT_PX / 2 })
      x += width + CHAR_PX
    }
    boxes.push({ index: li, left: 0, right: x - CHAR_PX, top, bottom: top + LINE_PITCH, centerY })
  })
  const width = Math.max(...boxes.map((b) => b.right))
  return { layout: { lines: boxes, words }, block: { width, height: lines.length * LINE_PITCH } }
}

/** Voice that follows the eyes: each word starts `lag` after the eyes first land on it. */
function voiceFollowing(fixations: readonly PlannedFixation[], layout: TextLayout, rng: () => number, lagMs: number): VoiceSegment[] {
  const firstLook = new Map<number, number>()
  for (const f of fixations) if (!firstLook.has(f.word)) firstLook.set(f.word, f.tStart)
  const n = layout.words.length
  const starts: number[] = []
  let prev = -Infinity
  for (let i = 0; i < n; i++) {
    const s = Math.max(prev + 120, (firstLook.get(i) ?? prev) + lagMs + 120 * gaussian(rng))
    starts.push(s)
    prev = s
  }
  const lastFix = fixations[fixations.length - 1]
  const end = Math.max(starts[n - 1] + 450, lastFix.tEnd + lagMs * 0.6)
  const segs: VoiceSegment[] = []
  for (let i = 0; i < n; i++) {
    const next = i + 1 < n ? starts[i + 1] : end
    const word = layout.words[i].text
    // A breath after punctuation and an occasional hesitation; otherwise words run together.
    const gap = /[.,!?;:]$/.test(word) ? 260 + 120 * rng() : rng() < 0.12 ? 160 + 200 * rng() : 0
    const segEnd = Math.max(starts[i] + 120, next - gap)
    const last = segs[segs.length - 1]
    if (last && starts[i] - last.endMs < 40) last.endMs = segEnd
    else segs.push({ startMs: starts[i], endMs: segEnd })
  }
  return segs.map((s) => ({ startMs: Math.round(s.startMs), endMs: Math.round(s.endMs) }))
}

/**
 * Gives the first look at a word a duration that grows with its syllables (a
 * reader who decodes), and a revisit a short one; keeps the planned saccades.
 */
function retimeBySyllables(planned: readonly PlannedFixation[], layout: TextLayout, rng: () => number): PlannedFixation[] {
  const syllables = layout.words.map((w) => countSyllables(w.text))
  const seen = new Set<number>()
  let t = planned.length ? planned[0].tStart : 0
  return planned.map((f, i) => {
    if (i > 0) t += f.tStart - planned[i - 1].tEnd
    const first = !seen.has(f.word)
    seen.add(f.word)
    const d = Math.max(120, first ? 90 + 260 * syllables[f.word] + 60 * gaussian(rng) : 190 + 50 * gaussian(rng))
    const out = { ...f, tStart: Math.round(t), tEnd: Math.round(t + d) }
    t += d
    return out
  })
}

function lineAt(fixations: readonly PlannedFixation[], t: number): number | null {
  let line: number | null = null
  for (const f of fixations) {
    if (f.tStart > t) break
    line = f.line
  }
  return line
}

export function buildPrerecorded(seed = 2026): PrerecordedSession {
  const rng = mulberry32(seed)
  // The first screen of each 3º ano oral text: one screen per demo text keeps
  // the recording short.
  const texts = READING_TEXTS.grade3.oral.map(({ screens: [text] }, ti) => {
    const { layout, block } = syntheticLayout(text.lines)
    // A young reader with frequent regressions; fixation durations retimed below.
    const plan = planReadingScanpath(layout, rng, {
      t0: 700,
      fixationMs: [200, 300],
      saccadeMs: 35,
      returnSweepMs: 120,
      regressionProb: 0.14,
      regressionMinPx: 40,
    })
    const fixations = retimeBySyllables(plan.fixations, layout, rng)
    const raw = sampleScanpath(fixations, rng, { hz: 30, noisePx: 14, timeJitterMs: 4 })
    // Webcam dropouts: about one sample in twenty-five has no estimate.
    const samples: GazeSample[] = raw.map((s) => (rng() < 0.04 ? { t: s.t, x: null, y: null } : s))
    const lagMs = 820 + ti * 60
    const voice = voiceFollowing(fixations, layout, rng, lagMs)
    const durationMs = Math.round(Math.max(voice[voice.length - 1].endMs, fixations[fixations.length - 1].tEnd) + 500)

    // The same limits as a real reading decide whether the gaze is given.
    const analysis = analyzeRecording(samples, layout.lines, GEOMETRY, DEFAULT_PIPELINE)
    const { gaze: measured, gazeQuality } = gazeResult(analysis, { checkPassed: true, accuracyDeg: null })
    const words = wordCount(text)
    const speechMs = Math.round(voice[voice.length - 1].endMs - voice[0].startMs)
    const session: ReadingRecord = {
      textId: text.id,
      mode: 'aloud',
      wordCount: words,
      readingMs: durationMs,
      wordsPerMinute: Math.round(wordsPerMinute(words, durationMs)),
      gaze:
        measured.status === 'measured'
          ? {
              status: 'measured',
              measures: {
                ...measured.measures,
                meanFixationMs: Math.round(measured.measures.meanFixationMs),
                lineDwellMs: measured.measures.lineDwellMs.map((ms) => (ms === null ? null : Math.round(ms))),
                meanLineStartFixationMs:
                  measured.measures.meanLineStartFixationMs === null ? null : Math.round(measured.measures.meanLineStartFixationMs),
              },
            }
          : measured,
      gazeQuality: {
        ...gazeQuality,
        samplesPerSecond: Math.round(gazeQuality.samplesPerSecond),
        validSamplePct: Math.round(gazeQuality.validSamplePct),
      },
      voice: { status: 'measured', measures: { speechMs, wordsPerMinute: Math.round(wordsPerMinute(words, speechMs)) } },
    }
    const gaze: TraceGaze[] = samples.map((s) =>
      normalizeGaze({ t: s.t, x: s.x, y: s.y, line: s.x === null ? null : lineAt(fixations, s.t) }, layout, block),
    )
    const trace: ReadingTrace = {
      textId: text.id,
      lines: text.lines,
      kind: 'oral',
      durationMs,
      gaze,
      voice,
      gazeProvenance: 'simulado',
      voiceProvenance: 'simulado',
      prerecorded: true,
    }
    return { trace, session }
  })
  return {
    format: PRERECORDED_FORMAT,
    provenance: 'simulado',
    note: 'Synthetic session for the demo fallback: simulated gaze (@dyssolution/gaze/testing) and a voice timeline that follows it. No real person.',
    startedAt: new Date(Date.UTC(2026, 10, 28, 14, 5, 0)).toISOString(),
    setup: { ageBand: '6-9', age: 8 },
    texts,
  }
}

/** True when a parsed JSON value looks like a pre-recorded session. */
export function isPrerecorded(v: unknown): v is PrerecordedSession {
  if (typeof v !== 'object' || v === null) return false
  const o = v as Partial<PrerecordedSession>
  return o.format === PRERECORDED_FORMAT && Array.isArray(o.texts) && o.texts.length > 0
}
