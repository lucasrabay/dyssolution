// Interface language. Screen text is PT-BR by default with an EN variant.
// Each feature declares its own strings with defineStrings() next to its code,
// so features never edit a shared strings file. Copy that touches what the
// product claims lives in ./claims.ts, in one place.

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'pt' | 'en'

interface LangState {
  lang: Lang
  setLang: (lang: Lang) => void
}

const LangContext = createContext<LangState>({ lang: 'pt', setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('pt')
  const value = useMemo(() => ({ lang, setLang }), [lang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangState {
  return useContext(LangContext)
}

/** A strings table: the EN table must have exactly the keys of the PT one. */
export type Strings<K extends string> = { pt: Record<K, string>; en: Record<K, string> }

/** Every table registered, for the strings review list (docs/ux/strings.md). */
export const STRING_TABLES: Record<string, Strings<string>> = {}

/**
 * Declare a feature's strings and get a hook that returns the table for the
 * current language. `name` is unique per table, e.g. 'modules.lexical'.
 */
export function defineStrings<K extends string>(name: string, table: Strings<K>): () => Record<K, string> {
  STRING_TABLES[name] = table
  return function useStrings() {
    const { lang } = useLang()
    return table[lang]
  }
}

/** Replace {name} placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
