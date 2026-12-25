// Which language the app reads in, and the locale dates, numbers and money are written in. Both are read by
// plain functions, at any time, label maps built as their module loads included: so the language is fixed
// for the life of the page, and changing it reloads

export type Language = 'es' | 'en'

// Each named in itself: whoever picks one may not read the other
export const LANGUAGE_NAMES: Record<Language, string> = { es: 'Español', en: 'English' }

const STORAGE_KEY = 'urpi-language'

// admin.html pins Urpi's staff app to English (data-language), whatever this browser chose
const pinned = typeof document === 'undefined' ? undefined : document.documentElement.dataset.language

function stored() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // blocked storage: the default
  }
}

let language: Language = (pinned ?? stored()) === 'en' ? 'en' : 'es'
let country = 'EC' // where the business is (ISO 3166-1), Urpi's home until one is open

if (typeof document !== 'undefined') document.documentElement.lang = language

export function currentLanguage() {
  return language
}

// For the tests, which read English
export function setLanguage(next: Language) {
  language = next
}

export function setCountry(next: string) {
  country = next
}

// "es-EC": the reader's language, written as people of the business's country do
export function currentLocale() {
  return `${language}-${country}`
}

// An Intl formatter for whichever locale is current, made once per locale
export function perLocale<T>(create: (locale: string) => T) {
  const made = new Map<string, T>()
  return () => {
    const locale = currentLocale()
    let formatter = made.get(locale)
    if (formatter === undefined) made.set(locale, (formatter = create(locale)))
    return formatter
  }
}

// Takes up the language the member saved, reloading the page when it reads in another; true when it does.
// Never where storage is blocked: the next load wouldn't remember it, and would reload again
export function followLanguage(saved: Language) {
  if (pinned || saved === language) return false
  try {
    localStorage.setItem(STORAGE_KEY, saved)
    if (localStorage.getItem(STORAGE_KEY) !== saved) return false
  } catch {
    return false
  }
  location.reload()
  return true
}
