import { describe, expect, it } from 'vitest'
import { hashString, seededRng, shuffle } from './rng.ts'

describe('seededRng', () => {
  it('repeats for the same seed and stays in [0, 1)', () => {
    const a = seededRng(42)
    const b = seededRng(42)
    for (let i = 0; i < 100; i++) {
      const x = a()
      expect(x).toBe(b())
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })
  it('differs between seeds', () => {
    expect(seededRng(1)()).not.toBe(seededRng(2)())
  })
})

describe('shuffle', () => {
  it('is a permutation and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8]
    const out = shuffle(input, seededRng(7))
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(out.slice().sort((x, y) => x - y)).toEqual(input)
  })
  it('is deterministic per seed', () => {
    expect(shuffle([1, 2, 3, 4, 5], seededRng(3))).toEqual(shuffle([1, 2, 3, 4, 5], seededRng(3)))
  })
})

describe('hashString', () => {
  it('is stable and spreads nearby strings', () => {
    expect(hashString('bola')).toBe(hashString('bola'))
    expect(hashString('bola')).not.toBe(hashString('bolo'))
  })
})
