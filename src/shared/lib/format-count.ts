import { perLocale } from '@/shared/i18n/language'

const countFormat = perLocale((locale) => new Intl.NumberFormat(locale))

// "1,204": a count, in the app's locale
export function formatCount(count: number) {
  return countFormat().format(count)
}
