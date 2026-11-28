import { describe, expect, it } from 'vitest'
import {
  asksTeacher, emptyAnswers, HISTORY_GUARDIAN, HISTORY_SELF, historyItems, missing, questionnaireResult, respondentFor, SCALES, TEACHER_ITEMS,
  type QuestionnaireAnswers,
} from './items.ts'

const child = { ageBand: '6-9', context: 'escola' } as const
const adult = { ageBand: '18+', context: 'autoavaliacao' } as const

function filled(setup: typeof child | typeof adult, score = 2): QuestionnaireAnswers {
  const a = emptyAnswers()
  for (const i of historyItems(respondentFor(setup))) a.history[i.id] = score
  if (asksTeacher(setup)) for (const i of TEACHER_ITEMS) a.teacher[i.id] = score
  return { ...a, glasses: 'nao', eyeExam: 'nao-sei', language: 'pt-BR', family: 'sim' }
}

describe('items', () => {
  it('every scale has five anchors in both languages', () => {
    for (const s of Object.values(SCALES)) {
      expect(s.pt).toHaveLength(5)
      expect(s.en).toHaveLength(5)
    }
  })
  it('ids are unique and the guardian set is the first five of the self set', () => {
    const ids = [...HISTORY_SELF, ...TEACHER_ITEMS].map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(HISTORY_GUARDIAN).toHaveLength(5)
    expect(HISTORY_SELF.slice(0, 5)).toEqual(HISTORY_GUARDIAN)
  })
  it('never names a condition', () => {
    for (const i of [...HISTORY_SELF, ...TEACHER_ITEMS]) expect(`${i.pt} ${i.en}`.toLowerCase()).not.toMatch(/dislex|dyslex/)
  })
})

describe('respondent and sections', () => {
  it('guardian for children, self for adults; teacher items only for children at school', () => {
    expect(respondentFor(child)).toBe('responsavel')
    expect(respondentFor(adult)).toBe('proprio')
    expect(asksTeacher(child)).toBe(true)
    expect(asksTeacher({ ageBand: '10-17', context: 'clinica' })).toBe(false)
    expect(asksTeacher({ ageBand: '18+', context: 'escola' })).toBe(false)
  })
})

describe('missing', () => {
  it('lists everything on an empty form and nothing on a full one', () => {
    expect(missing(child, emptyAnswers())).toHaveLength(5 + 6 + 4)
    expect(missing(child, filled(child))).toEqual([])
    expect(missing(adult, emptyAnswers())).toHaveLength(10 + 4)
  })
  it('lets the operator skip the history and teacher parts', () => {
    const a = { ...filled(child), history: {}, teacher: {}, historySkipped: true, teacherSkipped: true }
    expect(missing(child, a)).toEqual([])
  })
})

describe('questionnaireResult', () => {
  it('builds a real result with scores in item order', () => {
    const r = questionnaireResult(child, filled(child, 3), '2026-11-28T10:00:00.000Z', 90000.7)
    expect(r).toEqual({
      provenance: 'real', startedAt: '2026-11-28T10:00:00.000Z', durationMs: 90001, respondent: 'responsavel',
      arhq: [3, 3, 3, 3, 3], teacher: [3, 3, 3, 3, 3, 3],
      wearsGlasses: false, eyeExamLastYear: null, literacyLanguage: 'pt-BR', familyHistory: true,
    })
  })
  it('gives an empty arhq and no teacher items when skipped or not asked', () => {
    const skipped = questionnaireResult(child, { ...filled(child), historySkipped: true, teacherSkipped: true }, '', 0)
    expect(skipped.arhq).toEqual([])
    expect(skipped.teacher).toBeNull()
    const self = questionnaireResult(adult, filled(adult, 1), '', 0)
    expect(self.arhq).toHaveLength(10)
    expect(self.teacher).toBeNull()
    expect(self.respondent).toBe('proprio')
  })
})
