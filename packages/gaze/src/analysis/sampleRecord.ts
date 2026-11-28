// A SessionRecord without a camera, for building the screens around the
// session before <ReadingSession> exists, and for tests. A simulated reader
// goes through each requested text and the real analysis runs on the simulated
// gaze, so the record has the shape and the plausible sizes of a real one.
// The numbers say nothing about any person.

import { DEFAULT_PIPELINE } from '../config.ts'
import { CONTRACT_VERSION, type ReadingRecord, type ReadingTask, type SessionRecord, type SessionRequest } from '../contract.ts'
import type { ScreenGeometry } from '../types.ts'
import { analyzeRecording } from './pipeline.ts'
import { gazeResult, wordCount, wordsPerMinute } from './record.ts'
import { makeGridLayout, mulberry32, planReadingScanpath, sampleScanpath, type PlannedFixation } from './synthetic.ts'
import { voiceResult, type SpeechSegment } from './voice.ts'

export interface SampleRecordOptions {
  /** Same seed, same record. */
  seed?: number
  /** Gaze samples per second of the simulated laptop. A slow one (12, say) gives readings that are not measurable. */
  samplesPerSecond?: number
  /** Whether the dot check passed. */
  checkPassed?: boolean
  /** Whether a microphone was there for the readings aloud. */
  microphone?: boolean
  /** Whether the simulated reader spoke during the readings aloud. False gives readings with no speech. */
  speech?: boolean
  startedAt?: string
}

const DEFAULT_SCREEN_WIDTH_CM = 34
const DISTANCE_CM = 60
/** The text appears, and the reader takes a moment to start and to press the key at the end. */
const START_MS = 500
const END_MS = 400
/** Reading aloud, the voice trails the eyes; the reader is quiet during a return sweep. */
const VOICE_LAG_MS = 300

/** What a voice detector would hear: one stretch of speech per line, behind the eyes. */
function simulatedSpeech(fixations: readonly PlannedFixation[]): SpeechSegment[] {
  const segments: SpeechSegment[] = []
  let line = -1
  for (const f of fixations) {
    if (f.line !== line) {
      segments.push({ startMs: f.tStart + VOICE_LAG_MS, endMs: f.tEnd + VOICE_LAG_MS })
      line = f.line
    } else {
      segments[segments.length - 1].endMs = f.tEnd + VOICE_LAG_MS
    }
  }
  return segments
}

function simulateReading(task: ReadingTask, rng: () => number, hz: number, geometry: ScreenGeometry, options: SampleRecordOptions): ReadingRecord {
  const { text, mode } = task
  const words = wordCount(text)
  const layout = makeGridLayout({
    nLines: text.lines.length,
    wordsPerLine: Math.max(3, Math.round(words / Math.max(1, text.lines.length))),
    left: 200,
    top: 150,
    wordWidth: 90,
    wordGap: 25,
    linePitch: 66,
  })
  const plan = planReadingScanpath(layout, rng, {
    t0: START_MS,
    fixationMs: [180, 320],
    saccadeMs: 30,
    returnSweepMs: 50,
    regressionProb: 0.15,
  })
  const samples = sampleScanpath(plan.fixations, rng, { hz, noisePx: 6, timeJitterMs: 2 })
  const analysis = analyzeRecording(samples, layout.lines, geometry, DEFAULT_PIPELINE)
  const lastFixationEnd = plan.fixations.length > 0 ? plan.fixations[plan.fixations.length - 1].tEnd : START_MS
  const readingMs = Math.round(lastFixationEnd + END_MS)

  let voice: ReadingRecord['voice'] = null
  if (mode === 'aloud') {
    const segments = options.microphone === false ? null : options.speech === false ? [] : simulatedSpeech(plan.fixations)
    voice = voiceResult(segments, { startMs: 0, endMs: readingMs }, words)
  }

  return {
    textId: text.id,
    mode,
    wordCount: words,
    readingMs,
    wordsPerMinute: wordsPerMinute(words, readingMs),
    ...gazeResult(analysis, { checkPassed: options.checkPassed ?? true, accuracyDeg: 1.8 }),
    voice,
  }
}

/** The record a session could return for this request. */
export function sampleSessionRecord(request: SessionRequest, options: SampleRecordOptions = {}): SessionRecord {
  const rng = mulberry32(options.seed ?? 1)
  const checkPassed = options.checkPassed ?? true
  const geometry: ScreenGeometry = {
    screenWidthCm: request.screenWidthCm ?? DEFAULT_SCREEN_WIDTH_CM,
    screenWidthPx: 1440,
    distanceCm: DISTANCE_CM,
  }
  return {
    contractVersion: CONTRACT_VERSION,
    startedAt: options.startedAt ?? '2026-11-28T12:00:00.000Z',
    screen: { widthCm: request.screenWidthCm, distanceCm: null },
    check: { estimator: 'mediapipe', correctLinePct: checkPassed ? 98 : 60, passed: checkPassed },
    readings: request.readings.map((task) => simulateReading(task, rng, options.samplesPerSecond ?? 30, geometry, options)),
  }
}
