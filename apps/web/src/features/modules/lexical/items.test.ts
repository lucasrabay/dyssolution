import { describe, expect, it } from 'vitest'
import { LEXICAL_ITEMS, lexicalList, lexicalPractice, lexicalTrial, longestRun, MAX_RUN, toStimulus } from './items.ts'

function counts(list: { isWord: boolean; syllables: number }[]) {
  const c: Record<string, number> = {}
  for (const s of list) c[`${s.isWord ? 'w' : 'p'}${s.syllables}`] = (c[`${s.isWord ? 'w' : 'p'}${s.syllables}`] ?? 0) + 1
  return c
}

describe('lexical items', () => {
  it('has no duplicates and no pseudoword equal to a word in the list', () => {
    const items = LEXICAL_ITEMS.map(toStimulus)
    expect(new Set(items.map((i) => i.item)).size).toBe(items.length)
    const words = new Set(items.filter((i) => i.isWord).map((i) => i.item))
    for (const p of items.filter((i) => !i.isWord)) expect(words.has(p.item)).toBe(false)
  })

  it('counts letters as characters, with accented letters counted once', () => {
    expect(toStimulus({ spelled: 'pão', isWord: true, set: 'base' })).toEqual({ item: 'pão', isWord: true, syllables: 1, letters: 3 })
    expect(toStimulus({ spelled: 'te-le-vi-são', isWord: true, set: 'base' })).toMatchObject({ item: 'televisão', syllables: 4, letters: 9 })
  })

  it('pseudowords use only lower-case PT letters and legal codas', () => {
    for (const s of LEXICAL_ITEMS.filter((i) => !i.isWord)) {
      expect(s.spelled).toMatch(/^[a-zçãõáéíóúâêô-]+$/)
      for (const syl of s.spelled.split('-')) expect(syl).toMatch(/[aeiouãõáéíóúâêô]([lrszmn])?$/)
    }
  })

  it('matches letter length between words and pseudowords within each syllable count', () => {
    const items = LEXICAL_ITEMS.map(toStimulus)
    for (let syl = 1; syl <= 4; syl++) {
      const mean = (isWord: boolean) => {
        const xs = items.filter((i) => i.syllables === syl && i.isWord === isWord).map((i) => i.letters)
        return xs.reduce((a, b) => a + b, 0) / xs.length
      }
      expect(Math.abs(mean(true) - mean(false))).toBeLessThanOrEqual(0.6)
    }
  })
})

describe('lexicalList', () => {
  it('gives 40 balanced items for 6–17', () => {
    for (const band of ['6-9', '10-17'] as const) {
      const list = lexicalList(band)
      expect(list).toHaveLength(40)
      expect(counts(list)).toEqual({ w1: 5, w2: 5, w3: 5, w4: 5, p1: 5, p2: 5, p3: 5, p4: 5 })
    }
  })

  it('gives 60 items for 18+, words and pseudowords balanced in each syllable count', () => {
    const list = lexicalList('18+')
    expect(list).toHaveLength(60)
    expect(counts(list)).toEqual({ w1: 7, w2: 8, w3: 8, w4: 7, p1: 7, p2: 8, p3: 8, p4: 7 })
  })

  it('is fixed per seed and limits runs of the same kind', () => {
    expect(lexicalList('10-17')).toEqual(lexicalList('10-17'))
    expect(lexicalList('10-17', 1)).not.toEqual(lexicalList('10-17', 2))
    expect(longestRun(lexicalList('18+'))).toBeLessThanOrEqual(MAX_RUN)
    expect(longestRun(lexicalList('6-9', 99))).toBeLessThanOrEqual(MAX_RUN)
  })
})

describe('lexicalTrial', () => {
  const [word, pseudo] = lexicalPractice()
  it('scores answers and keeps the item fields', () => {
    expect(lexicalTrial(word, true, 812.4)).toEqual({ item: 'pato', isWord: true, syllables: 2, letters: 4, answeredWord: true, correct: true, rtMs: 812 })
    expect(lexicalTrial(pseudo, true, 700).correct).toBe(false)
    expect(lexicalTrial(pseudo, false, 700).correct).toBe(true)
  })
  it('records a missing answer as incorrect with no rt', () => {
    expect(lexicalTrial(word, null, 8000)).toMatchObject({ answeredWord: null, correct: false, rtMs: null })
  })
})
