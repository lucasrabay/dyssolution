import { describe, expect, it } from 'vitest'
import { CONTRAST_PAIRS, contrast, readVars, resolve } from '../contrast.ts'
import { BRAND_IDS } from './index.tsx'

// Vitest blanks CSS imports (even ?raw), and the web project has no Node
// types, so read the files through Node's built-in module loader.
const { readFileSync } = (
  globalThis as unknown as { process: { getBuiltinModule(id: 'node:fs'): { readFileSync(path: URL, enc: 'utf8'): string } } }
).process.getBuiltinModule('node:fs')
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8')

const base = readVars(read('../tokens.css'))
const brands = Object.fromEntries(BRAND_IDS.map((id) => [id, read(`./${id}.css`)]))

describe('brand tokens', () => {
  for (const [id, css] of Object.entries(brands)) {
    const own = readVars(css)
    const vars = { ...base, ...own }

    it(`${id}: every contrast pair passes WCAG AA`, () => {
      for (const p of CONTRAST_PAIRS) {
        const ratio = contrast(resolve(vars[p.fg], vars), resolve(vars[p.bg], vars))
        expect(ratio, `${id} ${p.fg} on ${p.bg} (${p.use})`).toBeGreaterThanOrEqual(p.min)
      }
    })

    it(`${id}: overrides only tokens that exist and never the reading instrument`, () => {
      for (const name of Object.keys(own)) {
        if (name === '--brand-id') continue
        expect(base, `${id} declares unknown token ${name}`).toHaveProperty(name)
        expect(name.startsWith('--color-reading') || name.startsWith('--reading') || name === '--font-reading', `${id} overrides ${name}`).toBe(false)
      }
      expect(css).toContain(`[data-brand='${id}']`)
    })
  }

  it('reading text is ordinary, large and widely spaced', () => {
    expect(Number(base['--reading-leading'])).toBeGreaterThanOrEqual(3)
    expect(base['--font-reading']).not.toMatch(/dyslexi|opendyslexic|lexend/i)
  })
})
