
import { useEffect, useState, type ReactNode } from 'react'

import { I18nContext, type Language, type Messages } from './i18n'
import en from './locales/en.json'
import es from './locales/es.json'

const LANGUAGE_KEY = 'lazy-lab-language'

const catalogs = {
  en,
  es,
} satisfies Record<Language, Messages>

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
