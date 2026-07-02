'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { t as translate, type Locale, LOCALES } from './i18n'

const LOCALE_KEY = 'glossa_locale'

interface LocaleContextValue {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (key: string) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(LOCALE_KEY) as Locale | null
    if (saved && LOCALES.some(l => l.value === saved)) {
      setLocaleState(saved)
    }
    setMounted(true)
  }, [])

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    localStorage.setItem(LOCALE_KEY, l)
    document.documentElement.lang = l === 'tg' ? 'tg' : l === 'ru' ? 'ru' : 'en'
  }, [])

  const t = useCallback((key: string) => translate(key, locale), [locale])

  if (!mounted) {
    return (
      <LocaleContext.Provider value={{ locale: 'en', setLocale, t: (k) => translate(k, 'en') }}>
        {children}
      </LocaleContext.Provider>
    )
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used within a LocaleProvider')
  return ctx
}
