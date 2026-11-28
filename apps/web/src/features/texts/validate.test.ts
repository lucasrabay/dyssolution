import { describe, expect, it } from 'vitest'
import type { ReadingText } from '@dyssolution/gaze'
import type { AgeBand } from '../assessment/types.ts'
import { MAX_CHARS, READING_TEXTS } from './texts.ts'
import { pickTexts, textTitle, textsForBand, usesCapitals } from './pick.ts'
import { textWords, validateText } from './validate.ts'
import { countSyllables, lineSyllables } from './syllables.ts'

const text = (lines: string[]): ReadingText => ({ id: 'x', language: 'pt-BR', origin: 'authored', lines })
const BANDS: AgeBand[] = ['6-9', '10-17', '18+']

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
  for (const band of BANDS) {
    for (const capitals of [false, true]) {
      const set = textsForBand(band, capitals)
      for (const t of [set.warmup, ...set.oral, set.silent]) {
        it(`${t.id} passes the validator`, () => {
          const r = validateText(t, { maxChars: MAX_CHARS[band] })
          expect(r.problems).toEqual([])
        })
      }
    }
  }
  it('has unique ids', () => {
    const ids = BANDS.flatMap((b) => {
      const s = READING_TEXTS[b]
      return [s.warmup, ...s.oral, s.silent].map((t) => t.id)
    })
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('gives warm-ups 3 lines and longer texts to older readers', () => {
    const words = (b: AgeBand) => textWords(READING_TEXTS[b].oral[0]).length
    expect(READING_TEXTS['6-9'].warmup.lines).toHaveLength(3)
    expect(words('6-9')).toBeLessThan(words('10-17'))
    expect(words('10-17')).toBeLessThanOrEqual(words('18+'))
  })
})

describe('pickTexts', () => {
  it('uses capitals under 8 years only', () => {
    expect(usesCapitals({ age: 6, schoolYear: 1, ageBand: '6-9' })).toBe(true)
    expect(usesCapitals({ age: 7, schoolYear: null, ageBand: '6-9' })).toBe(true)
    expect(usesCapitals({ age: 8, schoolYear: 3, ageBand: '6-9' })).toBe(false)
    expect(usesCapitals({ age: null, schoolYear: 2, ageBand: '6-9' })).toBe(true)
    expect(usesCapitals({ age: null, schoolYear: null, ageBand: '6-9' })).toBe(false)
    expect(usesCapitals({ age: null, schoolYear: null, ageBand: '18+' })).toBe(false)
  })
  it('uppercases with Portuguese rules and marks the id', () => {
    const set = pickTexts({ age: 6, schoolYear: 1, ageBand: '6-9' })
    expect(set.oral[0].lines[3]).toBe('AGORA A BOLA É DELE.')
    expect(set.oral[0].id).toBe('6-9.oral-1.caixa-alta')
    expect(textTitle(set.oral[0].id, 'pt')).toBe('O gato e a bola')
  })
  it('keeps ordinary case from 8 on', () => {
    const set = pickTexts({ age: 9, schoolYear: 4, ageBand: '6-9' })
    expect(set.oral[0].lines[0]).toBe('O gato viu uma bola.')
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
