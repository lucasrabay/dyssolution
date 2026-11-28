import { describe, expect, it } from 'vitest'
import type { RanKind } from '../../assessment/types.ts'
import { RAN_COLS, RAN_ROWS, RAN_SETS, ranGrid, ranKindFor, ranResult, summarizeRan } from './grid.ts'

describe('ranGrid', () => {
  for (const kind of ['cores', 'objetos', 'letras', 'digitos'] as RanKind[]) {
    it(`${kind}: 50 cells, each symbol 10 times, no immediate repeats, fixed per seed`, () => {
      const g = ranGrid(kind)
      expect(g).toHaveLength(RAN_ROWS * RAN_COLS)
      for (const s of RAN_SETS[kind]) expect(g.filter((id) => id === s.id)).toHaveLength(10)
      for (let i = 1; i < g.length; i++) expect(g[i]).not.toBe(g[i - 1])
      expect(ranGrid(kind)).toEqual(g)
    })
  }
  it('is not a repeating pattern, and other seeds give other grids', () => {
    const g = ranGrid('letras')
    expect(g.every((id, i) => i + 5 >= g.length || id === g[i + 5])).toBe(false)
    const rows = new Set(Array.from({ length: RAN_ROWS }, (_, r) => g.slice(r * RAN_COLS, (r + 1) * RAN_COLS).join()))
    expect(rows.size).toBe(RAN_ROWS)
    expect(ranGrid('letras', 7)).not.toEqual(g)
    for (let seed = 1; seed < 40; seed++) {
      const x = ranGrid('cores', seed)
      for (let i = 1; i < x.length; i++) expect(x[i]).not.toBe(x[i - 1])
    }
  })
})

describe('ranKindFor', () => {
  it('uses objects for young children and letters from 10 on', () => {
    expect(ranKindFor({ ageBand: '6-9' })).toBe('objetos')
    expect(ranKindFor({ ageBand: '10-17' })).toBe('letras')
    expect(ranKindFor({ ageBand: '18+' })).toBe('letras')
  })
})

describe('summarizeRan', () => {
  it('measures first onset to last offset from the grid appearing, and counts long pauses', () => {
    const segs = [
      { startMs: 500, endMs: 900 }, // before the grid: dropped
      { startMs: 2400, endMs: 3000 },
      { startMs: 3200, endMs: 4000 }, // gap 200: short
      { startMs: 4700, endMs: 5200 }, // gap 700: long
      { startMs: 9000, endMs: 9500 }, // after the end: dropped
    ]
    expect(summarizeRan(segs, 2000, 6000)).toEqual({
      totalMs: 2800,
      longPauses: 1,
      segments: [
        { startMs: 400, endMs: 1000 },
        { startMs: 1200, endMs: 2000 },
        { startMs: 2700, endMs: 3200 },
      ],
    })
  })

  it('clips segments that straddle the window', () => {
    expect(summarizeRan([{ startMs: 1500, endMs: 2500 }, { startMs: 5800, endMs: 6500 }], 2000, 6000)).toEqual({
      totalMs: 4000,
      longPauses: 1,
      segments: [
        { startMs: 0, endMs: 500 },
        { startMs: 3800, endMs: 4000 },
      ],
    })
  })

  it('returns no time without voice', () => {
    expect(summarizeRan([], 0, 1000)).toEqual({ totalMs: null, longPauses: 0, segments: [] })
  })
})

describe('ranResult', () => {
  it('is real and reports 50 items', () => {
    const r = ranResult('letras', { totalMs: 30000, longPauses: 2, segments: [] }, '2026-11-28T10:00:00.000Z', 61234.4)
    expect(r).toMatchObject({ provenance: 'real', kind: 'letras', itemCount: 50, totalMs: 30000, longPauses: 2, durationMs: 61234 })
  })
})
