// WCAG 2.x contrast for the design tokens. Pure functions, no DOM, so the
// brand test and docs/ux/build-brands.mjs share them.

/** #rgb or #rrggbb to [r, g, b] in 0..255. */
export function parseHex(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Not a hex colour: ${hex}`)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

/** Relative luminance (WCAG 2.x). */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contrast ratio between two colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** The custom properties declared in a CSS block, `--name: value;`. */
export function readVars(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}

/**
 * The pairs every brand must pass. `min` is 4.5 for text and 3 for large text,
 * control borders and focus rings (WCAG 1.4.3 and 1.4.11).
 */
export const CONTRAST_PAIRS: { fg: string; bg: string; min: number; use: string }[] = [
  { fg: '--color-text', bg: '--color-bg', min: 4.5, use: 'Body text on page' },
  { fg: '--color-text', bg: '--color-surface', min: 4.5, use: 'Body text on card' },
  { fg: '--color-muted', bg: '--color-bg', min: 4.5, use: 'Secondary text on page' },
  { fg: '--color-muted', bg: '--color-surface-sunken', min: 4.5, use: 'Secondary text on panel' },
  { fg: '--color-accent-ink', bg: '--color-surface', min: 4.5, use: 'Link, ghost button' },
  { fg: '--color-accent-contrast', bg: '--color-accent', min: 4.5, use: 'Primary button' },
  { fg: '--color-accent-contrast', bg: '--color-accent-strong', min: 4.5, use: 'Primary button, hover' },
  { fg: '--color-text', bg: '--color-accent-soft', min: 4.5, use: 'Selected option' },
  { fg: '--color-line-strong', bg: '--color-surface', min: 3, use: 'Control border, radio' },
  { fg: '--color-focus', bg: '--color-bg', min: 3, use: 'Focus ring' },
  { fg: '--color-level-low', bg: '--color-level-low-soft', min: 4.5, use: 'Level: low' },
  { fg: '--color-level-elevated', bg: '--color-level-elevated-soft', min: 4.5, use: 'Level: elevated' },
  { fg: '--color-level-inconclusive', bg: '--color-level-inconclusive-soft', min: 4.5, use: 'Level: inconclusive' },
  { fg: '--color-simulated-text', bg: '--color-simulated-bg', min: 4.5, use: '"Simulado" tag' },
  { fg: '--color-reading-text', bg: '--color-reading-bg', min: 7, use: 'Reading text (AAA)' },
]

/** Resolve var(--x) references against a table of tokens. */
export function resolve(value: string, vars: Record<string, string>, depth = 0): string {
  const m = value.match(/^var\((--[\w-]+)\)$/)
  if (!m || depth > 8) return value
  const next = vars[m[1]]
  if (next === undefined) throw new Error(`Unknown token ${m[1]}`)
  return resolve(next, vars, depth + 1)
}
