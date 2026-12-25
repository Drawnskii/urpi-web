import { currentLocale, perLocale } from '@/shared/i18n/language'

// "$120.50", "120.50 USD" where the locale has no symbol: in the app's locale. Money is a decimal string on the
// wire ("120.50"), never a float
export function formatMoney(amount: string, currency: string) {
  return new Intl.NumberFormat(currentLocale(), { style: 'currency', currency }).format(Number(amount))
}

// "$20", "$19.50": a price on offer, as short as it is said
export function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat(currentLocale(), {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    trailingZeroDisplay: 'stripIfInteger',
  }).format(Number(amount))
}

// What the backend takes for an amount of money: digits, at most two decimals
export function isAmount(value: string) {
  return /^\d{1,8}(\.\d{1,2})?$/.test(value)
}

// The decimal point the backend reads: a comma typed as one is accepted
export function normalizeAmount(value: string) {
  return value.trim().replace(',', '.')
}

// What the AI costs, in US dollars. Fractions of a cent are the usual size: up to 4 decimals, and never "$0.00"
// for something that cost
const SMALLEST_COST = 0.0001
const usd = perLocale(
  (locale) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 4 }),
)

export function formatCost(amount: string | number) {
  const value = Number(amount)
  return value > 0 && value < SMALLEST_COST ? `< ${usd().format(SMALLEST_COST)}` : usd().format(value)
}
