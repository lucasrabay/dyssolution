// Number formatting for the reading screens: PT uses a decimal comma.

import type { Lang } from '../../i18n/index.tsx'

const locale = (lang: Lang) => (lang === 'pt' ? 'pt-BR' : 'en-US')

export function formatSeconds(ms: number, lang: Lang): string {
  return `${new Intl.NumberFormat(locale(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(ms / 1000)} s`
}

export function formatMs(ms: number, lang: Lang): string {
  // No grouping: "1.017 ms" reads as a decimal in PT.
  return `${new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 0, useGrouping: false }).format(ms)} ms`
}

export function formatNumber(v: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(locale(lang), { maximumFractionDigits: digits }).format(v)
}
