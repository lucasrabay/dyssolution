import { describe, expect, it } from 'vitest'
import { matches, NOUNS, optionOrder, PHONOLOGY_ITEMS, phonologyTrial, sharedUnit, syllablesOf } from './items.ts'

describe('nouns', () => {
  it('syllables spell the word', () => {
    for (const n of Object.values(NOUNS)) expect(n.syllables.replace(/-/g, '')).toBe(n.word)
  })
})

describe('phonology items', () => {
  const measured = PHONOLOGY_ITEMS.filter((i) => !i.practice)

  it('has 12 measured items, syllable level before phoneme level, and a practice item before each level', () => {
    expect(measured).toHaveLength(12)
    const levels = PHONOLOGY_ITEMS.map((i) => i.level)
    expect(levels.lastIndexOf('silaba')).toBeLessThan(levels.indexOf('fonema'))
    expect(PHONOLOGY_ITEMS[0].practice).toBe(true)
    expect(PHONOLOGY_ITEMS.find((i) => i.level === 'fonema')?.practice).toBe(true)
  })

  it('has unique ids and three distinct options that differ from the target', () => {
    expect(new Set(PHONOLOGY_ITEMS.map((i) => i.id)).size).toBe(PHONOLOGY_ITEMS.length)
    for (const i of PHONOLOGY_ITEMS) {
      const opts = [i.correct, ...i.distractors]
      expect(new Set(opts).size).toBe(3)
      expect(opts).not.toContain(i.target)
    }
  })

  it('exactly one option shares the unit with the target', () => {
    for (const i of PHONOLOGY_ITEMS) {
      expect(matches(i, i.correct), i.id).toBe(true)
      for (const d of i.distractors) expect(matches(i, d), `${i.id} ${d}`).toBe(false)
    }
  })

  it('syllable-level distractors do not even share the first sound', () => {
    for (const i of PHONOLOGY_ITEMS.filter((x) => x.level === 'silaba' && x.task === 'inicio'))
      for (const d of i.distractors) expect(NOUNS[d].firstPhoneme).not.toBe(NOUNS[i.target].firstPhoneme)
  })

  it('phoneme items cannot be solved at the syllable level', () => {
    for (const i of PHONOLOGY_ITEMS.filter((x) => x.level === 'fonema')) expect(syllablesOf(i.correct)[0]).not.toBe(syllablesOf(i.target)[0])
  })

  it('reports the shared unit', () => {
    expect(sharedUnit(PHONOLOGY_ITEMS.find((i) => i.id === 'si-1')!)).toBe('bo')
    expect(sharedUnit(PHONOLOGY_ITEMS.find((i) => i.id === 'sf-1')!)).toBe('to')
    expect(sharedUnit(PHONOLOGY_ITEMS.find((i) => i.id === 'fi-1')!)).toBe('f')
  })
})

describe('optionOrder', () => {
  it('is fixed per item and puts the answer in more than one position', () => {
    const positions = new Set<number>()
    for (const i of PHONOLOGY_ITEMS) {
      const a = optionOrder(i)
      expect(a).toEqual(optionOrder(i))
      expect(a.slice().sort()).toEqual([i.correct, ...i.distractors].sort())
      positions.add(a.indexOf(i.correct))
    }
    expect(positions.size).toBeGreaterThan(1)
  })
})

describe('phonologyTrial', () => {
  it('records correctness, level, task and a rounded non-negative rt', () => {
    const item = PHONOLOGY_ITEMS[1]
    expect(phonologyTrial(item, item.correct, 1234.6)).toEqual({ itemId: 'si-1', level: 'silaba', task: 'inicio', correct: true, rtMs: 1235 })
    expect(phonologyTrial(item, item.distractors[0], -3).correct).toBe(false)
    expect(phonologyTrial(item, item.distractors[0], -3).rtMs).toBe(0)
  })
})
