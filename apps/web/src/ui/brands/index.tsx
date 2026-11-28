// The four brand directions (docs/ux/brands.html). The default, set on <html>
// in index.html and used when no attribute is present, is Compasso. A brand is
// only a token swap: see ../tokens.css and the files beside this one.

import { useEffect, useSyncExternalStore } from 'react'
import { defineStrings } from '../../i18n/index.tsx'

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

/** Each direction's mark, drawn on a 32-unit grid in currentColor plus the accent. */
function Mark({ brand }: { brand: BrandId }) {
  switch (brand) {
    case 'compasso':
      // A value inside its reference interval, as on a lab report: two limit
      // ticks, the band between them and the measured point on it. Also the
      // span between two bar lines of music (compasso).
      return (
        <>
          <path d="M5 9.5v13M27 9.5v13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M5 16h22" stroke="currentColor" strokeWidth="1.75" />
          <rect x="9.5" y="12.25" width="13" height="7.5" rx="3.75" style={{ fill: 'var(--color-accent)' }} />
          <circle cx="18.5" cy="16" r="4.25" style={{ fill: 'var(--color-surface)' }} stroke="currentColor" strokeWidth="2.25" />
        </>
      )
    case 'trilha':
      // A route with three stations; the last one, support, is filled.
      return (
        <>
          <path d="M5 23h9l5-8h8" fill="none" style={{ stroke: 'var(--color-accent)' }} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="5.5" cy="23" r="3" style={{ fill: 'var(--color-surface)' }} stroke="currentColor" strokeWidth="2" />
          <circle cx="16.5" cy="19" r="3" style={{ fill: 'var(--color-surface)' }} stroke="currentColor" strokeWidth="2" />
          <circle cx="26.5" cy="15" r="3.5" fill="currentColor" />
        </>
      )
    case 'entrelinhas':
      // Three lines of text and the mark that lives between two of them.
      return (
        <>
          <path d="M4 8h24M4 16h17M4 24h21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M23.5 12l2.5 0" style={{ stroke: 'var(--color-accent)' }} strokeWidth="3" strokeLinecap="round" />
          <path d="M7 12h14" style={{ stroke: 'var(--color-accent)' }} strokeWidth="1.25" strokeDasharray="1.5 2.5" strokeLinecap="round" />
        </>
      )
    case 'sinal':
      // One clear pulse rising out of a flat baseline.
      return (
        <>
          <rect x="15" y="6" width="7" height="18" style={{ fill: 'var(--color-accent)' }} />
          <path d="M3 24h12V6h7v18h7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="miter" />
        </>
      )
  }
}

/** The product's mark and name in the active brand. */
export function BrandMark({ size = 32, showName = true, brand }: { size?: number; showName?: boolean; brand?: BrandId }) {
  const active = useBrand()
  const id = brand ?? active
  return (
    <span className="brandmark" data-brand-mark={id}>
      <svg className="brandmark-glyph" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <Mark brand={id} />
      </svg>
      {showName && <span className="brandmark-name">{PRODUCT_NAME}</span>}
    </span>
  )
}
