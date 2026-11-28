import { describe, expect, it } from 'vitest'
import { makeGridLayout, mulberry32, planReadingScanpath } from './synthetic.ts'

describe('planned scanpaths', () => {
  const layout = makeGridLayout({ nLines: 4, wordsPerLine: 8, left: 0, top: 0, wordWidth: 60, wordGap: 12, linePitch: 80 })
  const base = { fixationMs: [200, 300] as [number, number], saccadeMs: 30, regressionProb: 0 }
  it('without refixations, fixates each word once', () => {
    expect(planReadingScanpath(layout, mulberry32(1), base).fixations).toHaveLength(32)
  })
  it('refixations add a second fixation on the same word, to its right, and take longer', () => {
    const one = planReadingScanpath(layout, mulberry32(1), base)
    const two = planReadingScanpath(layout, mulberry32(1), { ...base, refixationProb: 1 })
    expect(two.fixations).toHaveLength(64)
    expect(two.fixations[1].word).toBe(two.fixations[0].word)
    expect(two.fixations[1].x).toBeGreaterThan(two.fixations[0].x)
    expect(two.fixations.at(-1)!.tEnd).toBeGreaterThan(one.fixations.at(-1)!.tEnd * 1.8)
  })
  it('the word-length effect makes long words take longer', () => {
    const plan = planReadingScanpath(layout, mulberry32(1), { ...base, fixationMs: [200, 200], msPerPx: 2 })
    expect(plan.fixations[0].tEnd - plan.fixations[0].tStart).toBe(200 + 2 * 60)
  })
})
