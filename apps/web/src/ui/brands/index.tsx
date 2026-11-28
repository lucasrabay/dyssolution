// The four brand directions (docs/ux/brands.html). The default, set on <html>
// in index.html and used when no attribute is present, is Compasso. A brand is
// only a token swap: see ../tokens.css and the files beside this one.

import { useEffect, useSyncExternalStore } from 'react'
import { defineStrings } from '../../i18n/index.tsx'
import { MARK_D, MARK_EYE, MARK_GRID, MARK_PUPIL } from './mark.ts'

export const BRAND_IDS = ['compasso', 'trilha', 'entrelinhas', 'sinal'] as const
export type BrandId = (typeof BRAND_IDS)[number]
export const DEFAULT_BRAND: BrandId = 'compasso'

/** The product's name in every visual direction (team decision, 2026-11-28). */
export const PRODUCT_NAME = 'Dyssolution'

/** Names of the visual directions, for the team's comparison only; never shown as the product name. */
export const BRAND_NAMES: Record<BrandId, string> = {
  compasso: 'Compasso',
  trilha: 'Trilha',
  entrelinhas: 'Entrelinhas',
  sinal: 'Sinal',
}

export const useBrandStrings = defineStrings('ui.brand', {
  pt: {
    compasso: 'O ritmo da leitura, medido com cuidado.',
    trilha: 'Do primeiro sinal ao apoio certo.',
    entrelinhas: 'O que a leitura mostra, com o método à vista.',
    sinal: 'Um sinal honesto, medido neste aparelho.',
  },
  en: {
    compasso: 'The pace of reading, measured with care.',
    trilha: 'From the first sign to the right support.',
    entrelinhas: 'What reading shows, with the method in view.',
    sinal: 'An honest signal, measured on this device.',
  },
})

function isBrand(v: string | undefined): v is BrandId {
  return (BRAND_IDS as readonly string[]).includes(v ?? '')
}

function readBrand(): BrandId {
  const v = typeof document === 'undefined' ? undefined : document.documentElement.dataset.brand
  return isBrand(v) ? v : DEFAULT_BRAND
}

function subscribe(onChange: () => void): () => void {
  const obs = new MutationObserver(onChange)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-brand'] })
  return () => obs.disconnect()
}

/** The active brand, following `<html data-brand>`. */
export function useBrand(): BrandId {
  return useSyncExternalStore(subscribe, readBrand, () => DEFAULT_BRAND)
}

export function setBrand(id: BrandId): void {
  document.documentElement.dataset.brand = id
}

const STORAGE_KEY = 'ui.brand'

// Development only: ?brand=<id> in the address opens the app in that direction.
if (import.meta.env.DEV && typeof location !== 'undefined') {
  const fromUrl = new URLSearchParams(location.search).get('brand') ?? undefined
  if (isBrand(fromUrl)) setBrand(fromUrl)
}

/**
 * Development only: Shift+B cycles the four directions on <html data-brand>,
 * so the team can compare them in the running app. Remembers the last one in
 * this browser. Does nothing in a production build.
 */
export function useBrandSwitcher(): void {
  useEffect(() => {
    if (!import.meta.env.DEV) return
    try {
      const saved = localStorage.getItem(STORAGE_KEY) ?? undefined
      if (isBrand(saved) && !new URLSearchParams(location.search).has('brand')) setBrand(saved)
    } catch {
      /* storage blocked: keep the default */
    }
    const onKey = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'B' && e.key !== 'b')) return
      const t = e.target
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return
      const next = BRAND_IDS[(BRAND_IDS.indexOf(readBrand()) + 1) % BRAND_IDS.length]
      setBrand(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* ignore */
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

/** The product's mark and name. The mark is the same in every direction (./mark.ts); its colours follow the brand tokens. */
export function BrandMark({ size = 32, showName = true }: { size?: number; showName?: boolean }) {
  return (
    <span className="brandmark">
      <svg className="brandmark-glyph" width={size} height={size} viewBox={`0 0 ${MARK_GRID} ${MARK_GRID}`} aria-hidden="true" focusable="false">
        <path d={MARK_D} fill="currentColor" />
        <path d={MARK_EYE} style={{ fill: 'var(--color-surface)' }} />
        <circle cx={MARK_PUPIL.cx} cy={MARK_PUPIL.cy} r={MARK_PUPIL.r} style={{ fill: 'var(--color-accent)' }} />
      </svg>
      {showName && <span className="brandmark-name">{PRODUCT_NAME}</span>}
    </span>
  )
}
