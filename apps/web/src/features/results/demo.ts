// Simulated records for the hidden demo shortcut (Shift+D) and for building
// the result screens. Every module is marked provenance 'simulado': these are
// realistic made-up numbers, not data from any child (no child data, ever).
//
// DEMO_RECORD                an 8-year-old in 3º ano, school, camera + voice → elevado, decodificação
// DEMO_RECORD_LOW            the same setup → baixo
// DEMO_RECORD_INCONCLUSIVE   the same child, calibration failed and lines unassignable → inconclusivo

import type { ReadingMode, ReadingRecord } from '@dyssolution/gaze'
import type {
  AssessmentRecord,
  CalibrationResult,
  EnvironmentResult,
  ModuleBase,
  OralReadingResult,
  ReadingTextResult,
  SilentReadingResult,
} from '../assessment/types.ts'

type Variant = 'elevated' | 'low' | 'inconclusive'

const START = Date.parse('2026-11-28T14:00:00.000Z')

/** Deterministic noise so the demo looks the same every time. */
function rng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

function clock() {
  let t = START + 60_000 // setup and consent take about a minute
  return (durationMs: number): ModuleBase => {
    const base = { provenance: 'simulado' as const, startedAt: new Date(t).toISOString(), durationMs }
    t += durationMs + 5_000
    return base
  }
}

/**
 * The session's record of one demo text, in the contract's shape. In the
 * inconclusive variant the laptop was too slow and the line changes did not
 * match, so its gaze gives reasons and no numbers, as a real one would.
 */
function session(
  textId: string,
  mode: ReadingMode,
  words: number,
  readingMs: number,
  lineTimes: (number | null)[],
  v: Variant,
  r: () => number,
): ReadingRecord {
  const bad = v === 'inconclusive'
  const fixMs = v === 'low' ? 245 : 318
  const fixationCount = Math.round((readingMs * 0.86) / fixMs)
  const speechMs = Math.round(readingMs * 0.94)
  return {
    textId,
    mode,
    wordCount: words,
    readingMs,
    wordsPerMinute: Math.round((words * 60_000) / readingMs),
    gaze: bad
      ? { status: 'not-measurable', reasons: ['low-sample-rate', 'line-count-mismatch'] }
      : {
          status: 'measured',
          measures: {
            fixationCount,
            meanFixationMs: fixMs,
            lineDwellMs: lineTimes.map((x) => (x === null ? null : Math.round(x * 0.84))),
            meanLineStartFixationMs: fixMs + 58,
            regressionCount: Math.round(fixationCount * (v === 'low' ? 0.12 : 0.21)),
          },
        },
    gazeQuality: {
      samplesPerSecond: bad ? 13 : 23 + Math.round(r() * 2),
      validSamplePct: bad ? 71 : 92,
      accuracyDeg: bad ? 5.4 : 2.1,
      lineChangesDetected: bad ? Math.max(0, lineTimes.length - 3) : lineTimes.length - 1,
      lineChangesExpected: lineTimes.length - 1,
    },
    voice:
      mode === 'aloud'
        ? { status: 'measured', measures: { speechMs, wordsPerMinute: Math.round((words * 60_000) / speechMs) } }
        : null,
  }
}

/** Split a reading time over lines; `weights` mark lines with longer words. */
function lines(readingMs: number, weights: number[], r: () => number): number[] {
  const w = weights.map((x) => x * (0.92 + 0.16 * r()))
  const sum = w.reduce((a, b) => a + b, 0)
  return w.map((x) => Math.round((readingMs * x) / sum))
}

function oralReading(v: Variant, base: ModuleBase, r: () => number): OralReadingResult {
  const spec =
    v === 'low'
      ? [
          { words: 48, wcpm: 86, errors: 1, evs: 1310 },
          { words: 52, wcpm: 91, errors: 2, evs: 1380 },
          { words: 50, wcpm: 88, errors: 1, evs: 1350 },
        ]
      : [
          { words: 48, wcpm: 49, errors: 4, evs: 640 },
          { words: 52, wcpm: 56, errors: 3, evs: 760 },
          { words: 50, wcpm: 52, errors: 3, evs: 700 },
        ]
  const weights = [
    [1, 1.1, 1.35, 1],
    [1, 1.25, 1, 1.15],
    [1.1, 1, 1.3, 1.05],
  ]
  const texts: ReadingTextResult[] = spec.map((s, i) => {
    const readingMs = Math.round(((s.words - s.errors) / s.wcpm) * 60_000)
    const lineTimesMs = lines(readingMs, v === 'low' ? [1, 1, 1.05, 1] : weights[i], r)
    const textId = `demo-oral-${i + 1}`
    return {
      textId,
      wordCount: s.words,
      lineCount: 4,
      readingMs,
      wcpm: s.wcpm,
      errors: s.errors,
      eyeVoiceSpanMs: s.evs,
      lineTimesMs,
      session: session(textId, 'aloud', s.words, readingMs, lineTimesMs, v, r),
    }
  })
  return { ...base, texts }
}

function silentReading(v: Variant, base: ModuleBase, r: () => number): SilentReadingResult {
  const words = 46
  const readingMs = v === 'low' ? 30_400 : 52_300
  let lineTimesMs: (number | null)[] = lines(readingMs, v === 'low' ? [1, 1, 1.05, 1, 0.95] : [1, 1.2, 1.1, 1.35, 1], r)
  let assignableLinePct = 100
  if (v === 'elevated') {
    lineTimesMs = lineTimesMs.map((x, i) => (i === 2 ? null : x))
    assignableLinePct = 80
  }
  if (v === 'inconclusive') {
    // The gaze could not be measured: no line has a time.
    lineTimesMs = lineTimesMs.map(() => null)
    assignableLinePct = 0
  }
  const textId = 'demo-silent-1'
  return {
    ...base,
    text: {
      textId,
      wordCount: words,
      lineCount: 5,
      readingMs,
      wcpm: null,
      errors: null,
      eyeVoiceSpanMs: null,
      lineTimesMs,
      session: session(textId, 'silent', words, readingMs, lineTimesMs, v, r),
    },
    assignableLinePct,
  }
}

function build(v: Variant): AssessmentRecord {
  const r = rng(v === 'low' ? 7 : 42)
  const at = clock()
  const bad = v === 'inconclusive'
  const environment: EnvironmentResult = {
    ...at(38_000),
    cameraOk: true,
    effectiveHz: bad ? 14 : 24,
    lightOk: !bad,
    faceCentered: true,
    micOk: true,
    micLevelDb: -31,
  }
  const calibration: CalibrationResult = {
    ...at(bad ? 140_000 : 72_000),
    estimator: 'mediapipe',
    accuracyDeg: bad ? 5.4 : 2.1,
    precisionDeg: bad ? 2.3 : 0.8,
    effectiveHz: bad ? 13 : 24,
    attempts: bad ? 2 : 1,
    passed: !bad,
  }
  const oral = oralReading(v, at(215_000), r)
  const silent = silentReading(v, at(64_000), r)
  return {
    setup: { context: 'escola', ageBand: '6-9', age: 8, schoolYear: 3, sensorMode: 'camera-voz' },
    startedAt: new Date(START).toISOString(),
    modules: {
      environment,
      calibration,
      oralReading: oral,
      silentReading: silent,
    },
    skipped: {},
  }
}

/** A complete, realistic, simulated record: 8 years old, 3º ano, school, camera + voice → elevado, decodificação. */
export const DEMO_RECORD: AssessmentRecord = build('elevated')
export const DEMO_RECORD_LOW: AssessmentRecord = build('low')
export const DEMO_RECORD_INCONCLUSIVE: AssessmentRecord = build('inconclusive')
