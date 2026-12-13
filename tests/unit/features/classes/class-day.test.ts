import { describe, expect, it } from 'vitest'

import { toldLabel } from '@/features/classes/model/classes'

describe('what the member is told of the clients after a class changes', () => {
  it('says nobody had a seat, or that all were told', () => {
    expect(toldLabel({ clients: 0, told: 0 })).toBe('Nobody has a seat that day.')
    expect(toldLabel({ clients: 1, told: 1 })).toBe('The client was told.')
    expect(toldLabel({ clients: 4, told: 4 })).toBe('All 4 clients were told.')
  })

  it('asks the member to tell the rest in their chat', () => {
    expect(toldLabel({ clients: 4, told: 1 })).toBe('1 of 4 clients were told: tell the others in their chat.')
    expect(toldLabel({ clients: 2, told: 0 })).toBe('0 of 2 clients were told: tell the others in their chat.')
  })
})
