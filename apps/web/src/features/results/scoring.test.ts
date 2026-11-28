import { describe, expect, it } from 'vitest'
import type { AssessmentRecord, LexicalTrial, ModuleId } from '../assessment/types.ts'
import { DEMO_RECORD, DEMO_RECORD_INCONCLUSIVE, DEMO_RECORD_LOW } from './demo.ts'
import {
  MAX_FLAGS,
  median,
  pseudowordFeature,
  scoreRecord,
  severityOf,
  slope,
  voiceOnlyPossible,
  wcpmFeature,
  withinPerson,
  wordLengthFeature,
} from './scoring.ts'

describe('within-person profile', () => {
  it('marks points of attention across the reading measures', () => {
    const { domains, mean } = withinPerson(scoreRecord(DEMO_RECORD).features)
    expect(domains.map((d) => d.domain)).toEqual(['fluencia', 'olhar'])
    expect(domains.every((d) => d.standing === 'attention')).toBe(true)
    expect(mean).toBeGreaterThan(0.5)
  })
})

const base = { provenance: 'real' as const, startedAt: '2026-11-28T14:00:00.000Z', durationMs: 1000 }

function trial(item: string, isWord: boolean, syllables: number, rtMs: number | null, correct = true): LexicalTrial {
  return { item, isWord, syllables, letters: item.length, answeredWord: rtMs === null ? null : correct ? isWord : !isWord, correct: rtMs !== null && correct, rtMs }
}

function withModules(record: AssessmentRecord, change: (r: AssessmentRecord) => void): AssessmentRecord {
  const copy = structuredClone(record)
  change(copy)
  return copy
}

describe('statistics', () => {
  it('takes medians of odd and even lists', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 3, 2])).toBe(2.5)
    expect(median([])).toBeNull()
  })
  it('fits a least-squares slope', () => {
    expect(slope([{ x: 1, y: 10 }, { x: 2, y: 20 }, { x: 3, y: 30 }])).toBeCloseTo(10)
    expect(slope([{ x: 2, y: 1 }, { x: 2, y: 5 }])).toBeNull()
  })
  it('maps reference to 0 and threshold to 0.5, either direction', () => {
    expect(severityOf(1.4, { reference: 1.4, threshold: 1.8 }, 'higher-worse')).toBe(0)
    expect(severityOf(1.8, { reference: 1.4, threshold: 1.8 }, 'higher-worse')).toBeCloseTo(0.5)
    expect(severityOf(5, { reference: 1.4, threshold: 1.8 }, 'higher-worse')).toBe(1)
    expect(severityOf(56, { reference: 80, threshold: 56 }, 'lower-worse')).toBeCloseTo(0.5)
    expect(severityOf(100, { reference: 80, threshold: 56 }, 'lower-worse')).toBe(0)
  })
})

describe('word-length effect', () => {
  const trials = [
    trial('sol', true, 1, 1000),
    trial('casa', true, 2, 1100),
    trial('bola', true, 2, 1200),
    trial('janela', true, 3, 2400),
    trial('borboleta', true, 4, 2600),
    trial('cavalo', true, 3, 2500),
  ]
  it('is the ratio of long to short medians, with a ms-per-letter slope', () => {
    const f = wordLengthFeature({ ...base, trials }, '6-9')
    expect(f?.value).toBeCloseTo(2500 / 1100)
    expect(f?.flagged).toBe(true)
    expect(f?.detail.msPerLetter).toBeGreaterThan(0)
  })
  it('uses correct trials only and ignores anticipations', () => {
    const noisy = [...trials, trial('pé', true, 1, 9000, false), trial('mar', true, 1, 50)]
    expect(wordLengthFeature({ ...base, trials: noisy }, '6-9')?.value).toBeCloseTo(2500 / 1100)
  })
  it('needs three short and three long trials', () => {
    expect(wordLengthFeature({ ...base, trials: trials.slice(0, 4) }, '6-9')).toBeNull()
  })
})

describe('pseudoword accuracy', () => {
  it('counts answered pseudowords only', () => {
    const trials = [
      trial('bim', false, 1, 1200),
      trial('tul', false, 1, 1200, false),
      trial('lafo', false, 2, 1300),
      trial('gesu', false, 2, 1300),
      trial('nefa', false, 2, null),
      trial('casa', true, 2, 900),
    ]
    const f = pseudowordFeature({ ...base, trials }, '6-9')
    expect(f?.value).toBeCloseTo(0.75)
    expect(f?.detail.n).toBe(4)
  })
})

describe('WCPM', () => {
  it('takes the median of the voiced texts', () => {
    const text = (wcpm: number | null) => ({ textId: 't', wordCount: 50, lineCount: 4, readingMs: 40000, wcpm, errors: 2, eyeVoiceSpanMs: null, lineTimesMs: [], session: null })
    const f = wcpmFeature({ ...base, texts: [text(40), text(90), text(60), text(null)] }, 3)
    expect(f?.value).toBe(60)
    expect(f?.band.reference).toBe(80)
    expect(f?.detail.texts).toBe(3)
  })
})

describe('demo records', () => {
  it('DEMO_RECORD ends elevado with a decodificação profile', () => {
    const s = scoreRecord(DEMO_RECORD)
    expect(s.level).toBe('elevado')
    expect(s.profile).toBe('decodificacao')
    expect(s.flags.length).toBeLessThanOrEqual(MAX_FLAGS)
    expect(s.flags[0].core).toBe(true)
    expect(s.score?.value).toBeGreaterThan(50)
    expect(s.notMeasured).toEqual([])
    expect(s.gaze?.readingMs).toBeGreaterThan(0)
  })
  it('every demo module is labelled simulado, and the flow is the reading only', () => {
    for (const r of [DEMO_RECORD, DEMO_RECORD_LOW, DEMO_RECORD_INCONCLUSIVE]) {
      for (const m of Object.values(r.modules)) expect(m.provenance).toBe('simulado')
      expect(Object.keys(r.modules).sort()).toEqual(['calibration', 'environment', 'oralReading', 'silentReading'])
    }
  })
  it('DEMO_RECORD_LOW ends baixo with a lower score', () => {
    const s = scoreRecord(DEMO_RECORD_LOW)
    expect(s.level).toBe('baixo')
    expect(s.coreFlagCount).toBeLessThan(2)
    expect(s.score!.value).toBeLessThan(scoreRecord(DEMO_RECORD).score!.value)
  })
  it('DEMO_RECORD_INCONCLUSIVE gives reasons, no score and no profile', () => {
    const s = scoreRecord(DEMO_RECORD_INCONCLUSIVE)
    expect(s.level).toBe('inconclusivo')
    expect(s.reasons).toContain('calibration')
    expect(s.reasons).toContain('lines')
    expect(s.score).toBeNull()
    expect(s.profile).toBeNull()
    expect(s.quality.find((q) => q.module === 'calibration')?.status).toBe('falhou')
    expect(s.gazeReliable).toBe(false)
    expect(s.gaze).toBeNull()
  })
  it('voice only re-scores without gaze, and says what was left out', () => {
    expect(voiceOnlyPossible(DEMO_RECORD_INCONCLUSIVE)).toBe(true)
    const s = scoreRecord(DEMO_RECORD_INCONCLUSIVE, { ignoreGaze: true })
    expect(s.level).toBe('elevado')
    expect(s.features.some((f) => f.domain === 'olhar')).toBe(false)
    expect(s.notMeasured.map((n) => n.module)).toEqual(['calibration', 'silentReading'])
    expect(s.gaze).toBeNull()
  })
})

describe('quality gates and the level rule', () => {
  it('is inconclusive when no reading carries data', () => {
    const r = withModules(DEMO_RECORD, (c) => {
      delete c.modules.oralReading
      delete c.modules.silentReading
      c.skipped = { oralReading: 'permission', silentReading: 'operator' }
    })
    const s = scoreRecord(r)
    expect(s.level).toBe('inconclusivo')
    expect(s.reasons).toEqual(['too-few-modules'])
    expect(s.notMeasured).toContainEqual({ module: 'oralReading', reason: 'permission' })
  })
  it('treats a reading with no texts as not measured (insufficient)', () => {
    const r = withModules(DEMO_RECORD, (c) => {
      c.modules.oralReading!.texts = []
    })
    expect(scoreRecord(r).notMeasured).toContainEqual({ module: 'oralReading', reason: 'insufficient' })
  })
  it('in camera mode, a missing calibration is inconclusive; in voice mode it is just not measured', () => {
    const noCal = withModules(DEMO_RECORD, (c) => {
      delete c.modules.calibration
    })
    expect(scoreRecord(noCal).reasons).toContain('calibration')
    const voice = withModules(noCal, (c) => {
      c.setup.sensorMode = 'voz'
      delete c.modules.silentReading
      c.skipped.calibration = 'quality'
    })
    const s = scoreRecord(voice)
    expect(s.level).toBe('elevado')
    expect(s.notMeasured).toEqual([
      { module: 'calibration', reason: 'quality' },
      { module: 'silentReading', reason: 'sensor-mode' },
    ])
  })
  it('in camera-only mode, the silent reading alone gives a level and reading aloud is reported as not measured', () => {
    const camera = withModules(DEMO_RECORD, (c) => {
      c.setup.sensorMode = 'camera'
      delete c.modules.oralReading
    })
    const s = scoreRecord(camera)
    expect(s.level).not.toBe('inconclusivo')
    expect(s.features.some((f) => f.id === 'silentWpm')).toBe(true)
    expect(s.features.some((f) => f.id === 'wcpm' || f.id === 'eyeVoiceSpan')).toBe(false)
    expect(s.notMeasured).toEqual([{ module: 'oralReading', reason: 'sensor-mode' }])
    expect(s.gaze?.readingMs).toBeGreaterThan(0)
  })
  it('in camera-only mode, a failed calibration is still inconclusive', () => {
    const camera = withModules(DEMO_RECORD_INCONCLUSIVE, (c) => {
      c.setup.sensorMode = 'camera'
      delete c.modules.oralReading
    })
    expect(scoreRecord(camera).reasons).toContain('calibration')
  })
  it('one core flag alone stays baixo when three reading measures were made', () => {
    const r = withModules(DEMO_RECORD_LOW, (c) => {
      // Silent reading three times slower: one flag, nothing else.
      c.modules.silentReading!.text.readingMs *= 3
    })
    const s = scoreRecord(r)
    expect(s.coreFlagCount).toBe(1)
    expect(s.level).toBe('baixo')
  })
  it('widens the interval when fewer modules were measured', () => {
    const full = scoreRecord(DEMO_RECORD).score!
    const voice = withModules(DEMO_RECORD, (c) => {
      c.setup.sensorMode = 'voz'
      for (const m of ['calibration', 'silentReading'] as ModuleId[]) delete c.modules[m]
    })
    const few = scoreRecord(voice).score!
    expect(few.high - few.low).toBeGreaterThan(full.high - full.low)
  })
  it('stub-shaped modules (empty trials, nulls) do not throw', () => {
    const r: AssessmentRecord = {
      setup: { context: 'clinica', ageBand: '18+', age: null, schoolYear: null, sensorMode: 'toque' },
      startedAt: base.startedAt,
      modules: {
        phonology: { ...base, trials: [] },
        lexical: { ...base, trials: [] },
        questionnaire: { ...base, respondent: 'proprio', arhq: [], teacher: null, wearsGlasses: null, eyeExamLastYear: null, literacyLanguage: 'pt-BR', familyHistory: null },
      },
      skipped: {},
    }
    const s = scoreRecord(r)
    expect(s.level).toBe('inconclusivo')
    expect(s.reasons).toEqual(['too-few-modules'])
  })
})
