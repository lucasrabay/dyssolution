// Age changes the skin, never the layout of a measurement screen
// (docs/ux-brief.md §3). The skin is one attribute on <html>, data-age, that
// styles.css reads for letter case, illustration density and type size of
// instructions. Copy register and length come from the strings: use byAge().

import { useEffect } from 'react'

/** early = 6–7 (CAIXA ALTA, letra bastão), child = 8–9, teen = 10–17, adult = 18+. */
export type AgeSkin = 'early' | 'child' | 'teen' | 'adult'

/** Structural, so the design system does not depend on the assessment types. */
export interface AgeInput {
  ageBand: '6-9' | '10-17' | '18+'
  age: number | null
}

export function ageSkin(setup: AgeInput): AgeSkin {
  if (setup.ageBand === '18+') return 'adult'
  if (setup.ageBand === '10-17') return 'teen'
  // Without an exact age, the 6–9 band gets capitals: a 6-year-old who only
  // reads letra bastão cannot read lower case, an older child reads both.
  return setup.age !== null && setup.age >= 8 ? 'child' : 'early'
}

/** Pick copy for the skin; teen falls back to adult and child to early when missing. */
export function byAge<T>(skin: AgeSkin, options: { early: T; child?: T; teen?: T; adult: T }): T {
  switch (skin) {
    case 'early':
      return options.early
    case 'child':
      return options.child ?? options.early
    case 'teen':
      return options.teen ?? options.adult
    case 'adult':
      return options.adult
  }
}

/** Keep <html data-age> in step with the running assessment; removes it when there is none. */
export function useAgeSkin(setup: AgeInput | null | undefined): AgeSkin | null {
  const skin = setup ? ageSkin(setup) : null
  useEffect(() => {
    const root = document.documentElement
    if (skin) root.dataset.age = skin
    else delete root.dataset.age
  }, [skin])
  return skin
}
