// Age changes the skin, never the layout of a measurement screen
// (docs/ux-brief.md §3). The skin is one attribute on <html>, data-age, that
// styles.css reads for letter case, illustration density and type size of
// instructions. Copy register and length come from the strings: use byAge().

import { useEffect } from 'react'

/** early = 6–7 (CAIXA ALTA, letra bastão), child = 8–9, teen = 10–17, adult = 18+. The setup now offers the 6–9 band from 3º ano only, so `early` needs an age under 8. */
export type AgeSkin = 'early' | 'child' | 'teen' | 'adult'

/** Structural, so the design system does not depend on the assessment types. */
export interface AgeInput {
  ageBand: '6-9' | '10-17' | '18+'
  age: number | null
}

export function ageSkin(setup: AgeInput): AgeSkin {
  if (setup.ageBand === '18+') return 'adult'
  if (setup.ageBand === '10-17') return 'teen'
  // The setup offers this band from 3º ano only (8–9 years; docs/decisions/0006),
  // so without an exact age the reader is a child. Capitals stay for an age
  // under 8, should one be given.
  return setup.age !== null && setup.age < 8 ? 'early' : 'child'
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
