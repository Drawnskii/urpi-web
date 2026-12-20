import { describe, expect, it } from 'vitest'

import { formatCost, formatMoney, normalizeAmount } from '@/shared/lib'

describe('money', () => {
  it('reads a comma as the decimal point', () => {
    expect(normalizeAmount(' 3,50 ')).toBe('3.50')
  })

  it('shows a decimal string with its currency', () => {
    expect(formatMoney('12.50', 'USD')).toMatch(/12[.,]50/)
  })
})

// The viewer's locale decides the symbol and the separators: compared without them
const digits = (text: string) => text.replace(/[^\d.,<]/g, '').replace(',', '.')

describe('formatCost', () => {
  it('keeps the fractions of a cent a reply costs', () => {
    expect(digits(formatCost('0.001500'))).toBe('0.0015')
  })

  it('shows two decimals for whole cents and nothing spent', () => {
    expect(digits(formatCost('1.5'))).toBe('1.50')
    expect(digits(formatCost('0'))).toBe('0.00')
  })

  it('never shows something that cost as nothing', () => {
    expect(digits(formatCost('0.000004'))).toBe('<0.0001')
  })
})
