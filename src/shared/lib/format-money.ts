// "$120.50", "120.50 USD" where the locale has no symbol: in the viewer's locale. Money is a decimal string on the
// wire ("120.50"), never a float
export function formatMoney(amount: string, currency: string) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(amount))
}

// What the backend takes for an amount of money: digits, at most two decimals
export function isAmount(value: string) {
  return /^\d{1,8}(\.\d{1,2})?$/.test(value)
}

// The decimal point the backend reads: a comma typed as one is accepted
export function normalizeAmount(value: string) {
  return value.trim().replace(',', '.')
}
