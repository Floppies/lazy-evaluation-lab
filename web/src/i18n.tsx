
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import en from './locales/en.json'
import es from './locales/es.json'

export type Language = 'en' | 'es'
export type Messages = typeof en
export type HelpKey = Exclude<keyof Messages['help'], 'button'>

const LANGUAGE_KEY = 'lazy-lab-language'

const catalogs = {
  en,
  es,
} satisfies Record<Language, Messages>

interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  messages: Messages
}

const I18nContext = createContext<I18nContextValue | null>(null)

function initialLanguage(): Language {
  const saved = localStorage.getItem(LANGUAGE_KEY)

  if (saved === 'en' || saved === 'es') {
    return saved
  }

  return navigator.language.toLowerCase().startsWith('es')
    ? 'es'
    : 'en'
}

export function I18nProvider({
  children,
}: {
  children: ReactNode
}) {
  const [language, setLanguage] =
    useState<Language>(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem(LANGUAGE_KEY, language)
  }, [language])

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        messages: catalogs[language],
      }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)

  if (!context) {
    throw new Error('useI18n requires I18nProvider')
  }

  return context
}
