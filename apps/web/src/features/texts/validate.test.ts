import { describe, expect, it } from 'vitest'
import type { ReadingText } from '@dyssolution/gaze'
import { MAX_CHARS, READING_TEXTS, type MeasuredText, type TextSetId } from './texts.ts'
import { baseTextId, pickTexts, textSetFor, textTitle, textsForSet, usesCapitals } from './pick.ts'
import { textWords, validateText } from './validate.ts'
import { countSyllables, lineSyllables } from './syllables.ts'

const text = (lines: string[]): ReadingText => ({ id: 'x', language: 'pt-BR', origin: 'authored', lines })
const SETS: TextSetId[] = ['grade3', 'grades4to5', 'teens', 'adults']
const measured = (s: { oral: readonly MeasuredText[]; silent: MeasuredText }) => [...s.oral, s.silent]
const words = (m: MeasuredText) => m.screens.reduce((n, s) => n + textWords(s).length, 0)

describe('validateText', () => {
  it('accepts lines of similar width', () => {
    const r = validateText(text(['O gato viu uma bola.', 'A bola rolou na rua.', 'O gato correu atrás.']))
    expect(r.ok).toBe(true)
    expect(r.lineChars).toEqual([20, 20, 20])
  })
  it('rejects too few and too many lines', () => {
    expect(validateText(text(['Uma linha só.', 'Outra linha.'])).ok).toBe(false)
    expect(validateText(text(Array(6).fill('Linha com palavras.'))).ok).toBe(false)
  })
  it('rejects a short line among long ones', () => {
    const r = validateText(text(['Uma linha bem comprida aqui.', 'Outra linha bem comprida.', 'Curta sim.']))
    expect(r.ok).toBe(false)
    expect(r.problems.join()).toMatch(/spread/)
  })
  it('rejects stray spaces, long lines and one-word lines', () => {
    expect(validateText(text([' Espaço no início.', 'Linha normal aqui.', 'Linha normal ali.'])).ok).toBe(false)
    expect(validateText(text(['Dois  espaços aqui.', 'Linha normal aqui.', 'Linha normal ali.'])).ok).toBe(false)
    expect(validateText(text(['Sozinha', 'Linha normal', 'Linha normal'])).ok).toBe(false)
    expect(validateText(text(['a b c d e', 'a b c d e', 'a b c d e']), { maxChars: 8 }).ok).toBe(false)
  })
})

describe('READING_TEXTS', () => {
  for (const id of SETS) {
    for (const capitals of [false, true]) {
      const set = textsForSet(id, capitals)
      for (const t of [set.warmup, ...measured(set).flatMap((m) => m.screens)]) {
        it(`${t.id} passes the validator`, () => {
          const r = validateText(t, { maxChars: MAX_CHARS[id] })
          expect(r.problems).toEqual([])
        })
      }
    }
  }
  it('has unique ids', () => {
    const ids = SETS.flatMap((id) => {
      const s = READING_TEXTS[id]
      return [s.warmup.id, ...measured(s).flatMap((m) => [m.id, ...m.screens.map((x) => x.id)])]
    })
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('gives warm-ups 3 lines', () => {
    for (const id of SETS) expect(READING_TEXTS[id].warmup.lines).toHaveLength(3)
  })
  it('gives children about 46 words per text and adults about 230 to 250', () => {
    for (const id of ['grade3', 'grades4to5'] as const) {
      for (const m of measured(READING_TEXTS[id])) {
        expect(words(m), m.id).toBeGreaterThanOrEqual(40)
        expect(words(m), m.id).toBeLessThanOrEqual(55)
      }
    }
    for (const m of measured(READING_TEXTS.adults)) {
      expect(words(m), m.id).toBeGreaterThanOrEqual(230)
      expect(words(m), m.id).toBeLessThanOrEqual(265)
    }
  })
  it('keeps the lines of a text at similar widths across its screens', () => {
    for (const id of SETS) {
      for (const m of measured(READING_TEXTS[id])) {
        const chars = m.screens.flatMap((s) => s.lines.map((l) => l.length))
        expect(Math.min(...chars) / Math.max(...chars), m.id).toBeGreaterThanOrEqual(0.55)
      }
    }
  })
  it('asks one question per measured text, with three different options and a valid answer', () => {
    for (const id of SETS) {
      for (const m of measured(READING_TEXTS[id])) {
        expect(m.question.options, m.id).toHaveLength(3)
        expect(new Set(m.question.options).size, m.id).toBe(3)
        expect(m.question.answer, m.id).toBeGreaterThanOrEqual(0)
        expect(m.question.answer, m.id).toBeLessThan(3)
      }
    }
  })
  it('never says what the product may not say', () => {
    for (const id of SETS) {
      const s = READING_TEXTS[id]
      const all = [...s.warmup.lines, ...measured(s).flatMap((m) => [m.question.prompt, ...m.screens.flatMap((x) => x.lines)])]
      for (const line of all) expect(line.toLowerCase()).not.toMatch(/dislexi|diagn[oó]stic|triagem|rastreio/)
    }
  })
})

describe('pickTexts', () => {
  it('picks the set by band and school year', () => {
    expect(textSetFor({ ageBand: '6-9', schoolYear: 3 })).toBe('grade3')
    expect(textSetFor({ ageBand: '6-9', schoolYear: null })).toBe('grade3')
    expect(textSetFor({ ageBand: '6-9', schoolYear: 4 })).toBe('grades4to5')
    expect(textSetFor({ ageBand: '10-17', schoolYear: 5 })).toBe('grades4to5')
    expect(textSetFor({ ageBand: '10-17', schoolYear: 6 })).toBe('teens')
    expect(textSetFor({ ageBand: '10-17', schoolYear: null })).toBe('teens')
    expect(textSetFor({ ageBand: '18+', schoolYear: null })).toBe('adults')
  })
  it('uses capitals under 8 years only', () => {
    expect(usesCapitals({ age: 6, schoolYear: 1, ageBand: '6-9' })).toBe(true)
    expect(usesCapitals({ age: 7, schoolYear: null, ageBand: '6-9' })).toBe(true)
    expect(usesCapitals({ age: 8, schoolYear: 3, ageBand: '6-9' })).toBe(false)
    expect(usesCapitals({ age: null, schoolYear: 2, ageBand: '6-9' })).toBe(true)
    expect(usesCapitals({ age: null, schoolYear: null, ageBand: '6-9' })).toBe(false)
    expect(usesCapitals({ age: null, schoolYear: null, ageBand: '18+' })).toBe(false)
  })
  it('uppercases every screen with Portuguese rules and marks the ids', () => {
    const set = pickTexts({ age: 7, schoolYear: null, ageBand: '6-9' })
    const first = set.oral[0].screens[0]
    expect(first.lines[0]).toBe(first.lines[0].toLocaleUpperCase('pt-BR'))
    expect(first.id).toBe('grade3.oral-1.tela-1.caixa-alta')
    expect(textTitle(first.id, 'pt')).toBe('O cachorro do parque')
  })
  it('keeps ordinary case from 8 on', () => {
    const set = pickTexts({ age: 9, schoolYear: 4, ageBand: '6-9' })
    expect(set.id).toBe('grades4to5')
    expect(set.oral[0].screens[0].lines[0]).toBe('Marina queria descobrir por que')
  })
  it('finds the text a screen belongs to', () => {
    expect(baseTextId('adultos.oral-2.tela-3')).toBe('adultos.oral-2')
    expect(baseTextId('grade3.oral-1.tela-1.caixa-alta')).toBe('grade3.oral-1')
    expect(baseTextId('grade3.aquecimento')).toBe('grade3.aquecimento')
  })
})

describe('countSyllables', () => {
  const cases: [string, number][] = [
    ['gato', 2], ['bola', 2], ['pai', 1], ['dia', 2], ['rua', 2], ['saúde', 3], ['água', 2], ['queijo', 2],
    ['pão', 1], ['mãe', 1], ['coelho', 3], ['fui', 1], ['biblioteca', 5], ['Amanhã,', 3], ['é', 1], ['O', 1],
  ]
  for (const [w, n] of cases) it(`${w} has ${n}`, () => expect(countSyllables(w)).toBe(n))
  it('counts each word of a line', () => expect(lineSyllables('O gato viu uma bola.')).toEqual([1, 2, 1, 2, 2]))
})
