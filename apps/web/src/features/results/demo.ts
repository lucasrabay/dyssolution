// Simulated records for the hidden demo shortcut (Shift+D) and for building
// the result screens. Every module is marked provenance 'simulado': these are
// realistic made-up numbers, not data from any child (no child data, ever).
//
// DEMO_RECORD                an 8-year-old in 3º ano, school, camera + voice → elevado, decodificação
// DEMO_RECORD_LOW            the same setup → baixo
// DEMO_RECORD_INCONCLUSIVE   the same child, calibration failed and lines unassignable → inconclusivo

import { CONTRACT_VERSION, type SessionRecord } from '@dyssolution/gaze'
import type {
  AssessmentRecord,
  CalibrationResult,
  EnvironmentResult,
  LexicalResult,
  LexicalTrial,
  ModuleBase,
  OralReadingResult,
  PhonologyResult,
  PhonologyTrial,
  QuestionnaireResult,
  RanResult,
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

// Words and LexPorBR-style pseudowords, 5 per syllable count (1–4).
const WORDS: string[][] = [
  ['sol', 'pé', 'mar', 'flor', 'pão'],
  ['casa', 'bola', 'gato', 'pato', 'mesa'],
  ['janela', 'sapato', 'boneca', 'cavalo', 'menino'],
  ['borboleta', 'bicicleta', 'telefone', 'abacaxi', 'professora'],
]
const PSEUDOWORDS: string[][] = [
  ['bim', 'tul', 'fás', 'pler', 'gon'],
  ['lafo', 'gesu', 'tarpo', 'mibo', 'nefa'],
  ['sapino', 'janoca', 'merubo', 'tavelo', 'fobalo'],
  ['tamirola', 'pecubari', 'lomitesa', 'cabunelo', 'fidarope'],
]

function lexical(v: Variant, base: ModuleBase, r: () => number): LexicalResult {
  const slow = v !== 'low'
  // Median RT per syllable count, ms. Elevated: long words ≈ 2.3× short ones.
  const wordRt = slow ? [1040, 1160, 2300, 2720] : [800, 900, 1140, 1300]
  const pseudoRt = slow ? [1500, 1700, 2900, 3400] : [1050, 1150, 1450, 1650]
  // Which items are answered wrongly (index within the 20 of each kind).
  const wordErrors = slow ? [13, 17] : [18]
  const pseudoErrors = slow ? [2, 6, 9, 11, 12, 14, 16, 18] : [12, 17]
  const noAnswer = slow ? [19] : []
  const trials: LexicalTrial[] = []
  const add = (item: string, isWord: boolean, syllables: number, i: number, rt: number, errors: number[]) => {
    const missed = !isWord && noAnswer.includes(i)
    const wrong = errors.includes(i)
    trials.push({
      item,
      isWord,
      syllables,
      letters: [...item].length,
      answeredWord: missed ? null : wrong ? !isWord : isWord,
      correct: !missed && !wrong,
      rtMs: missed ? null : Math.round(rt * (0.88 + 0.24 * r())),
    })
  }
  for (let s = 0; s < 4; s++) {
    WORDS[s].forEach((w, j) => add(w, true, s + 1, s * 5 + j, wordRt[s], wordErrors))
    PSEUDOWORDS[s].forEach((w, j) => add(w, false, s + 1, s * 5 + j, pseudoRt[s], pseudoErrors))
  }
  // Interleave words and pseudowords the way the module presents them.
  const order = trials.map((t) => ({ t, k: r() })).sort((a, b) => a.k - b.k)
  return { ...base, trials: order.map((o) => o.t) }
}

function phonology(v: Variant, base: ModuleBase, r: () => number): PhonologyResult {
  // Elevated: 7/8 syllables, 5/8 phonemes (75%, below the reference but not flagged).
  const wrong = v === 'low' ? [5, 13] : [6, 10, 12, 15]
  const trials: PhonologyTrial[] = []
  for (let i = 0; i < 16; i++) {
    const level = i < 8 ? 'silaba' : 'fonema'
    trials.push({
      itemId: `${level}-${(i % 8) + 1}`,
      level,
      task: i % 2 === 0 ? 'inicio' : 'fim',
      correct: !wrong.includes(i),
      rtMs: Math.round((level === 'silaba' ? 1900 : 2600) * (v === 'low' ? 0.8 : 1.1) * (0.8 + 0.4 * r())),
    })
  }
  return { ...base, trials }
}

function ran(v: Variant, base: ModuleBase, r: () => number): RanResult {
  const itemCount = 40
  const perItem = v === 'low' ? 610 : 850
  const pauseAt = v === 'low' ? [22] : [7, 15, 23, 31, 36]
  const segments: { startMs: number; endMs: number }[] = []
  let t = 700
  for (let i = 0; i < itemCount; i++) {
    const say = Math.round(perItem * 0.55 * (0.85 + 0.3 * r()))
    segments.push({ startMs: t, endMs: t + say })
    const gap = pauseAt.includes(i) ? 560 + Math.round(300 * r()) : Math.round(perItem - say + (r() - 0.5) * 80)
    t += say + Math.max(40, gap)
  }
  const totalMs = segments[segments.length - 1].endMs - segments[0].startMs
  return { ...base, kind: 'letras', itemCount, totalMs, longPauses: pauseAt.length, segments }
}

function session(textId: string, startedAt: string, readingMs: number, lineTimes: (number | null)[], v: Variant, r: () => number): SessionRecord {
  const bad = v === 'inconclusive'
  const fixMs = v === 'low' ? 245 : 318
  const assigned = lineTimes.map((x) => (x === null ? 0 : Math.round(x * 0.84)))
  const fixationCount = Math.round((readingMs * 0.86) / fixMs)
  return {
    contractVersion: CONTRACT_VERSION,
    textId,
    startedAt,
    readingMs,
    quality: {
      estimator: 'mediapipe',
      samplesPerSecond: bad ? 13 : 23 + Math.round(r() * 2),
      validSamplePct: bad ? 71 : 92,
      accuracyDeg: bad ? 5.4 : 2.1,
      correctLinePct: bad ? 41 : 81,
      lineChangesDetected: bad ? Math.max(0, lineTimes.length - 3) : lineTimes.length - 1,
      lineChangesExpected: lineTimes.length - 1,
    },
    measures: {
      fixationCount,
      meanFixationMs: fixMs,
      medianFixationMs: fixMs - 22,
      forwardCount: Math.round(fixationCount * 0.62),
      regressionCount: Math.round(fixationCount * (v === 'low' ? 0.12 : 0.21)),
      returnSweepCount: lineTimes.length - 1,
      otherCount: Math.round(fixationCount * 0.06),
      unassignedFixations: lineTimes.filter((x) => x === null).length * 9 + (bad ? 20 : 2),
      dwellPerLineMs: assigned,
    },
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
    const startedAt = new Date(Date.parse(base.startedAt) + 20_000 + i * 70_000).toISOString()
    return {
      textId,
      wordCount: s.words,
      lineCount: 4,
      readingMs,
      wcpm: s.wcpm,
      errors: s.errors,
      eyeVoiceSpanMs: s.evs,
      lineTimesMs,
      session: session(textId, startedAt, readingMs, lineTimesMs, v, r),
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
    lineTimesMs = lineTimesMs.map((x, i) => (i === 1 || i === 2 || i === 4 ? null : x))
    assignableLinePct = 38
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
      session: session(textId, base.startedAt, readingMs, lineTimesMs, v, r),
    },
    assignableLinePct,
  }
}

function questionnaire(v: Variant, base: ModuleBase): QuestionnaireResult {
  const low = v === 'low'
  return {
    ...base,
    respondent: 'responsavel',
    arhq: low ? [1, 0, 1, 1, 0] : [3, 2, 3, 2, 2],
    teacher: low ? [1, 0, 1, 1] : [2, 2, 1, 2],
    wearsGlasses: false,
    eyeExamLastYear: low,
    literacyLanguage: 'pt-BR',
    familyHistory: !low,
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
  const phon = phonology(v, at(88_000), r)
  const ranResult = ran(v, at(52_000), r)
  const lex = lexical(v, at(118_000), r)
  const oral = oralReading(v, at(215_000), r)
  const silent = silentReading(v, at(64_000), r)
  const quest = questionnaire(v, at(85_000))
  return {
    setup: { context: 'escola', ageBand: '6-9', age: 8, schoolYear: 3, sensorMode: 'camera-voz' },
    startedAt: new Date(START).toISOString(),
    modules: {
      environment,
      calibration,
      phonology: phon,
      ran: ranResult,
      lexical: lex,
      oralReading: oral,
      silentReading: silent,
      questionnaire: quest,
    },
    skipped: {},
  }
}

/** A complete, realistic, simulated record: 8 years old, 3º ano, school, camera + voice → elevado, decodificação. */
export const DEMO_RECORD: AssessmentRecord = build('elevated')
export const DEMO_RECORD_LOW: AssessmentRecord = build('low')
export const DEMO_RECORD_INCONCLUSIVE: AssessmentRecord = build('inconclusive')
