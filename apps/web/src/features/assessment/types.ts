// The seam between the modules that measure and the result that reads them.
// Each module hands one of these results to the flow; the result feature
// computes level, profile and flags from an AssessmentRecord and nothing else.
// Everything here stays in the browser's memory (docs/privacy.md).

import type { EstimatorId, ReadingMetrics } from '@dyssolution/gaze'

/** How far the gaze measures of one text can be trusted (the shape of session contract v0). */
export interface TextGazeQuality {
  estimator: EstimatorId
  samplesPerSecond: number
  validSamplePct: number
  accuracyDeg: number | null
  correctLinePct: number | null
  lineChangesDetected: number
  lineChangesExpected: number
}

/**
 * The gaze measures of one text, as the screens use them. This is the shape of
 * session contract v0. Contract v1 (decision 0004: a SessionRequest of several
 * readings in, a TextGazeRecord with per-reading outcomes back) is not adopted
 * by the screens yet; moving them to it is pending work for both pairs.
 */
export interface TextGazeRecord {
  contractVersion: number
  textId: string
  startedAt: string
  readingMs: number
  quality: TextGazeQuality
  measures: ReadingMetrics
}

export type CareContext = 'clinica' | 'escola' | 'autoavaliacao'
export type AgeBand = '6-9' | '10-17' | '18+'
/** What each mode turns on: ./sensors.ts. */
export type SensorMode = 'camera-voz' | 'camera' | 'voz' | 'toque'

export interface Setup {
  context: CareContext
  ageBand: AgeBand
  /** Age in years, when the operator gave it. */
  age: number | null
  /** School year (1 to 9) for children in school, when given. */
  schoolYear: number | null
  sensorMode: SensorMode
}

/** Whether a number came from a real measurement or from demo data. */
export type Provenance = 'real' | 'simulado'

export interface ModuleBase {
  provenance: Provenance
  /** Time the module started, ISO 8601. */
  startedAt: string
  durationMs: number
}

export interface EnvironmentResult extends ModuleBase {
  cameraOk: boolean
  /** Effective frames per second of the face tracker. */
  effectiveHz: number | null
  lightOk: boolean | null
  faceCentered: boolean | null
  micOk: boolean
  micLevelDb: number | null
}

export interface CalibrationResult extends ModuleBase {
  estimator: EstimatorId
  /** Mean error on the validation points, degrees of visual angle. */
  accuracyDeg: number | null
  /** Sample-to-sample spread on the validation points, degrees. */
  precisionDeg: number | null
  effectiveHz: number | null
  attempts: number
  passed: boolean
}

export interface PhonologyTrial {
  itemId: string
  level: 'silaba' | 'fonema'
  task: 'inicio' | 'fim'
  correct: boolean
  rtMs: number
}
export interface PhonologyResult extends ModuleBase {
  trials: PhonologyTrial[]
}

export type RanKind = 'cores' | 'objetos' | 'letras' | 'digitos'
export interface RanResult extends ModuleBase {
  kind: RanKind
  itemCount: number
  /** From the first voice onset to the last voice offset. */
  totalMs: number | null
  /** Silent gaps longer than 500 ms while naming. */
  longPauses: number
  /** Voice-activity segments, ms from the grid appearing. */
  segments: { startMs: number; endMs: number }[]
}

export interface LexicalTrial {
  item: string
  isWord: boolean
  syllables: number
  letters: number
  answeredWord: boolean | null
  correct: boolean
  rtMs: number | null
}
export interface LexicalResult extends ModuleBase {
  trials: LexicalTrial[]
}

export interface ReadingTextResult {
  textId: string
  wordCount: number
  lineCount: number
  /** Total reading time: the baseline shown next to every gaze measure. */
  readingMs: number
  /** Words correct per minute; null when no voice was recorded. */
  wcpm: number | null
  /** Reading errors, only from word-level voice follow; null otherwise. */
  errors: number | null
  /** Median lag of the voice behind the eyes, ms; null without both signals. */
  eyeVoiceSpanMs: number | null
  /** Time per line from the voice or the gaze, ms, indexed by line. */
  lineTimesMs: (number | null)[]
  /** The gaze session, when the camera was used. */
  session: TextGazeRecord | null
  /** Screens the text was shown on; absent or 1 when it fit one screen. */
  screenCount?: number
  /** Whether the question after the text was answered right; absent or null when none was asked. */
  comprehensionCorrect?: boolean | null
}
export interface OralReadingResult extends ModuleBase {
  texts: ReadingTextResult[]
}
export interface SilentReadingResult extends ModuleBase {
  text: ReadingTextResult
  /** Share of lines that could be assigned, percent. */
  assignableLinePct: number | null
}

export interface QuestionnaireResult extends ModuleBase {
  respondent: 'responsavel' | 'proprio'
  /** ARHQ-style items, 0 (never) to 4 (always), higher = more difficulty. */
  arhq: number[]
  /** Teacher items, school context only, same scale. */
  teacher: number[] | null
  wearsGlasses: boolean | null
  eyeExamLastYear: boolean | null
  literacyLanguage: 'pt-BR' | 'outra'
  familyHistory: boolean | null
}

export interface ModuleResults {
  environment: EnvironmentResult
  calibration: CalibrationResult
  phonology: PhonologyResult
  ran: RanResult
  lexical: LexicalResult
  oralReading: OralReadingResult
  silentReading: SilentReadingResult
  questionnaire: QuestionnaireResult
}
export type ModuleId = keyof ModuleResults

export interface AssessmentRecord {
  setup: Setup
  startedAt: string
  modules: Partial<ModuleResults>
  /** Modules that were skipped, and why, so the result can say what was not measured. */
  skipped: Partial<Record<ModuleId, 'sensor-mode' | 'permission' | 'quality' | 'operator'>>
}
