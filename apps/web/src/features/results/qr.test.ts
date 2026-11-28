import { describe, expect, it } from 'vitest'
import { dataCodewords, encodeQr, formatBits, rsDivisor, rsRemainder, versionBits } from './qr.ts'

describe('QR building blocks', () => {
  it('computes Reed–Solomon codewords (ISO example "HELLO WORLD", 1-M)', () => {
    const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17]
    expect(rsRemainder(data, rsDivisor(10))).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23])
  })
  it('computes format and version bits from the standard tables', () => {
    expect(formatBits('M', 0)).toBe(0x5412)
    expect(formatBits('L', 0)).toBe(0x77c4)
    expect(formatBits('H', 0)).toBe(0x1689)
    expect(versionBits(7)).toBe(0x07c94)
    expect(versionBits(40)).toBe(0x28c69)
  })
  it('knows the data capacities', () => {
    expect(dataCodewords(1, 'L')).toBe(19)
    expect(dataCodewords(1, 'M')).toBe(16)
    expect(dataCodewords(10, 'M')).toBe(216)
    expect(dataCodewords(40, 'L')).toBe(2956)
  })
})

describe('encodeQr', () => {
  it('picks the smallest version that fits and draws the finder patterns', () => {
    const qr = encodeQr('nao e diagnostico', 'M')
    expect(qr.version).toBe(2)
    expect(qr.size).toBe(25)
    // Finder pattern corners: dark ring, light ring, dark centre.
    for (const [x, y] of [[0, 0], [qr.size - 7, 0], [0, qr.size - 7]]) {
      expect(qr.modules[y][x]).toBe(true)
      expect(qr.modules[y + 1][x + 1]).toBe(false)
      expect(qr.modules[y + 3][x + 3]).toBe(true)
    }
    // The dark module.
    expect(qr.modules[qr.size - 8][8]).toBe(true)
  })
  it('grows with the text and is deterministic', () => {
    const long = 'x'.repeat(300)
    const a = encodeQr(long, 'M')
    expect(a.version).toBeGreaterThanOrEqual(10)
    expect(encodeQr(long, 'M').modules).toEqual(a.modules)
  })
  it('refuses text that cannot fit', () => {
    expect(() => encodeQr('x'.repeat(3000), 'L')).toThrow()
  })
})
