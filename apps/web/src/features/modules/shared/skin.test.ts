import { describe, expect, it } from 'vitest'
import { displayCase, skinFor, usesUpperCase } from './skin.ts'

describe('usesUpperCase', () => {
  it('follows the age when given', () => {
    expect(usesUpperCase({ ageBand: '6-9', age: 6, schoolYear: null })).toBe(true)
    expect(usesUpperCase({ ageBand: '6-9', age: 7, schoolYear: 3 })).toBe(true)
    expect(usesUpperCase({ ageBand: '6-9', age: 8, schoolYear: 1 })).toBe(false)
  })
  it('falls back to the school year, then to ordinary case', () => {
    expect(usesUpperCase({ ageBand: '6-9', age: null, schoolYear: 2 })).toBe(true)
    expect(usesUpperCase({ ageBand: '6-9', age: null, schoolYear: 3 })).toBe(false)
    expect(usesUpperCase({ ageBand: '6-9', age: null, schoolYear: null })).toBe(false)
    expect(usesUpperCase({ ageBand: '10-17', age: null, schoolYear: null })).toBe(false)
    expect(usesUpperCase({ ageBand: '18+', age: null, schoolYear: null })).toBe(false)
  })
})

describe('skinFor', () => {
  it('maps bands to tones and keeps game framing for children only', () => {
    expect(skinFor({ ageBand: '6-9', age: null, schoolYear: null })).toMatchObject({ tone: 'infantil', gameFraming: true })
    expect(skinFor({ ageBand: '10-17', age: 12, schoolYear: 7 })).toMatchObject({ tone: 'juvenil', gameFraming: false, upper: false })
    expect(skinFor({ ageBand: '18+', age: 30, schoolYear: null })).toMatchObject({ tone: 'adulto', gameFraming: false, playfulArt: false })
  })
})

describe('displayCase', () => {
  it('upper-cases Portuguese letters with diacritics', () => {
    expect(displayCase('maçã', { upper: true })).toBe('MAÇÃ')
    expect(displayCase('televisão', { upper: false })).toBe('televisão')
  })
})
