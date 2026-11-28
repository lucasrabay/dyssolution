// Keeps docs/ux/brands.html in step with the app's real tokens.
//
//   node docs/ux/build-brands.mjs
//
// Rewrites three generated regions of brands.html in place, between markers:
//   /* @fonts:start */ … /* @fonts:end */     the self-hosted fonts as data URIs,
//                                              so the page makes no request at all
//   /* @tokens:start */ … /* @tokens:end */   .dir-<id> { --tokens } from
//                                              apps/web/src/ui/tokens.css + brands/<id>.css
//   <!-- @palette:<id>:start --> … end -->     swatches and the WCAG contrast table
// Everything else in the page is hand-written.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CONTRAST_PAIRS, contrast, readVars, resolve } from '../../apps/web/src/ui/contrast.ts'

const root = new URL('../../', import.meta.url)
const read = (p) => readFileSync(new URL(p, root), 'utf8')
const page = new URL('./brands.html', import.meta.url)

const BRANDS = ['compasso', 'trilha', 'entrelinhas', 'sinal']
const base = readVars(read('apps/web/src/ui/tokens.css'))
const tokens = Object.fromEntries(BRANDS.map((id) => [id, { ...base, ...readVars(read(`apps/web/src/ui/brands/${id}.css`)) }]))

const FONTS = [
  ['Noto Sans', 'normal', '100 900', 'noto-sans/noto-sans-latin-wght-normal.woff2'],
  ['Public Sans', 'normal', '100 900', 'public-sans/public-sans-latin-wght-normal.woff2'],
  ['Hanken Grotesk', 'normal', '100 900', 'hanken-grotesk/hanken-grotesk-latin-wght-normal.woff2'],
  ['Source Serif 4', 'normal', '200 900', 'source-serif-4/source-serif-4-latin-wght-normal.woff2'],
  ['Source Serif 4', 'italic', '200 900', 'source-serif-4/source-serif-4-latin-wght-italic.woff2'],
  ['Source Sans 3', 'normal', '200 900', 'source-sans-3/source-sans-3-latin-wght-normal.woff2'],
  ['Archivo', 'normal', '100 900', 'archivo/archivo-latin-wght-normal.woff2'],
]

const fonts = FONTS.map(([family, style, weight, file]) => {
  const b64 = readFileSync(new URL(`apps/web/public/fonts/${file}`, root)).toString('base64')
  return `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2')}`
}).join('\n')

const tokenCss = BRANDS.map((id) => {
  const body = Object.entries(tokens[id])
    .filter(([k]) => k !== '--brand-id')
    .map(([k, v]) => `${k}:${v}`)
    .join(';')
  return `.dir-${id}{${body}}`
}).join('\n')

const SWATCHES = [
  ['--color-bg', 'Page'],
  ['--color-surface', 'Card'],
  ['--color-surface-sunken', 'Panel'],
  ['--color-text', 'Text'],
  ['--color-muted', 'Secondary'],
  ['--color-line-strong', 'Control'],
  ['--color-accent', 'Accent'],
  ['--color-accent-strong', 'Accent, hover'],
  ['--color-accent-soft', 'Accent, soft'],
  ['--color-band', 'Reference band'],
  ['--color-level-low', 'Level low'],
  ['--color-level-elevated', 'Level elevated'],
  ['--color-level-inconclusive', 'Inconclusive'],
]

const fmt = (r) => r.toFixed(2).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m))

function palette(id) {
  const v = tokens[id]
  const hex = (name) => resolve(v[name], v).toUpperCase()
  const sw = SWATCHES.map(([name, label]) => {
    const h = hex(name)
    const onText = contrast(h, '#FFFFFF') >= contrast(h, hex('--color-text')) ? '#FFFFFF' : hex('--color-text')
    return `<li class="sw"><span class="sw-chip" style="background:${h};color:${onText}">Aa</span><span class="sw-name">${label}</span><code>${h}</code></li>`
  }).join('')
  const rows = CONTRAST_PAIRS.map((p) => {
    const fg = hex(p.fg)
    const bg = hex(p.bg)
    const r = contrast(fg, bg)
    const grade = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large / UI' : 'fail'
    const ok = r >= p.min
    const sample = p.min < 4.5 ? `<span class="pair pair-ui" style="background:${bg};box-shadow:inset 0 0 0 3px ${fg}"></span>` : `<span class="pair" style="background:${bg};color:${fg}">Ag</span>`
    return `<tr><td>${sample}</td><td>${p.use}</td><td><code>${fg}</code> on <code>${bg}</code></td><td class="ratio">${fmt(r)}:1</td><td><span class="grade ${ok ? 'ok' : 'bad'}">${ok ? grade : `FAIL (needs ${p.min})`}</span></td></tr>`
  }).join('')
  return `<ul class="swatches">${sw}</ul>
<table class="contrast"><caption>WCAG 2.x contrast, computed from <code>apps/web/src/ui/${id === 'compasso' ? 'tokens.css' : `brands/${id}.css`}</code></caption><thead><tr><th scope="col"><span class="visually-hidden">Sample</span></th><th scope="col">Use</th><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">Grade</th></tr></thead><tbody>${rows}</tbody></table>`
}

let html = readFileSync(page, 'utf8')
const swap = (start, end, body) => {
  const i = html.indexOf(start)
  const j = html.indexOf(end)
  if (i < 0 || j < i) throw new Error(`Marker not found: ${start}`)
  html = html.slice(0, i + start.length) + '\n' + body + '\n' + html.slice(j)
}
swap('/* @fonts:start */', '/* @fonts:end */', fonts)
swap('/* @tokens:start */', '/* @tokens:end */', tokenCss)
for (const id of BRANDS) swap(`<!-- @palette:${id}:start -->`, `<!-- @palette:${id}:end -->`, palette(id))
writeFileSync(page, html)
console.log(`Wrote ${fileURLToPath(page)} (${Math.round(html.length / 1024)} KB)`)
