import { describe, expect, it } from 'vitest'

import { formatMoney, normalizeAmount } from '@/shared/lib'

describe('money', () => {
  it('reads a comma as the decimal point', () => {
    expect(normalizeAmount(' 3,50 ')).toBe('3.50')
  })

  it('shows a decimal string with its currency', () => {
    expect(formatMoney('12.50', 'USD')).toMatch(/12[.,]50/)
  })
})
