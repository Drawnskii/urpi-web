import { setCountry, setLanguage } from '@/shared/i18n'

// The tests read the app in English, as written in the US, whatever machine runs them. Runs before each test
// file's imports, so labels built as a module loads are English too
setLanguage('en')
setCountry('US')
