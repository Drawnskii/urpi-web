import { describe, expect, it } from 'vitest'

import { dealClientLabel, dealValueLabel, formatTotals, isFinished } from '@/features/deals/model/deal'
import { deal } from '@tests/fakes/deals'

describe('deal labels', () => {
  it('names the client by their name, else their number', () => {
    expect(dealClientLabel(deal('a', 'new'))).toBe('Ana López')
    expect(dealClientLabel(deal('a', 'new', { client_name: null }))).toBe('+593978944392')
    expect(dealClientLabel(deal('a', 'new', { client_name: null, client_phone_number: null }))).toBe('Unknown client')
  })

  it('shows a value with its currency, and nothing without one', () => {
    expect(dealValueLabel(deal('a', 'new', { value: '120.50', currency: 'USD' }))).toMatch(/120[.,]50/)
    expect(dealValueLabel(deal('a', 'new'))).toBeNull()
  })

  it('shows a stage’s value once per currency', () => {
    const text = formatTotals([
      { currency: 'USD', amount: '300.00' },
      { currency: 'EUR', amount: '12.00' },
    ])

    expect(text).toMatch(/300/)
    expect(text).toMatch(/12/)
    expect(text).toContain(' · ')
    expect(formatTotals([])).toBeNull()
  })

  it('counts won and lost as finished', () => {
    expect([isFinished('OPEN'), isFinished('WON'), isFinished('LOST')]).toEqual([false, true, true])
  })
})
