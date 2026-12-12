
import { createContext, useContext } from 'react'
import en from './locales/en.json'

export type Language = 'en' | 'es'
export type Messages = typeof en
export type HelpKey = Exclude<keyof Messages['help'], 'button'>

export interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  messages: Messages
}

export const I18nContext =
  createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)

  if (!context) {
    throw new Error('useI18n requires I18nProvider')
  }

  return context
}
