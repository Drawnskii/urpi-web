import { describe, expect, it } from 'vitest'

import { changeLines, entryLabel, minutesLeft, ticketOf } from '@/features/support/model/support'

describe('ticketOf', () => {
  it('reads the ticket from the link’s fragment', () => {
    expect(ticketOf('#ticket=abc-123')).toBe('abc-123')
    expect(ticketOf('')).toBeNull()
  })
})

describe('minutesLeft', () => {
  it('counts whole minutes up, and never under zero', () => {
    const now = Date.parse('2026-10-09T12:00:00Z')

    expect(minutesLeft('2026-10-09T12:29:01Z', now)).toBe(30)
    expect(minutesLeft('2026-10-09T11:59:00Z', now)).toBe(0)
  })
})

describe('entryLabel', () => {
  it('names a change after its request, and says why when there is a reason', () => {
    const at = '2026-10-09T12:00:00Z'

    expect(entryLabel({ created_at: at, action: 'CHANGED', detail: { request: 'change_catalog_item' } })).toBe(
      'Change catalog item',
    )
    expect(entryLabel({ created_at: at, action: 'ACT_ON', detail: { reason: 'fix the price' } })).toBe(
      'Could make changes: fix the price',
    )
    expect(entryLabel({ created_at: at, action: 'ENTERED', detail: null })).toBe('Entered')
  })
})

describe('changeLines', () => {
  it('shows only the fields that differ, before and after', () => {
    const change = { entity: 'catalog_items', op: 'changed', id: '1', before: { price: '10.00', name: 'Torta' } } as const

    expect(changeLines({ ...change, after: { price: '12.00', name: 'Torta' } })).toEqual([
      'Catalog items changed',
      'Price: 10.00 → 12.00',
    ])
  })

  it('shows the plain values of a new or removed row: no ids, blanks or nested data', () => {
    const after = { first_name: 'Ana', notes: null, chat_id: 'c1', tags: [], extra: { a: 1 } }
    const created = { entity: 'clients', op: 'created', id: '1', before: null, after } as const

    expect(changeLines(created)).toEqual(['Clients created', 'First name: Ana'])
    expect(changeLines({ ...created, op: 'removed', before: { first_name: 'Ana' }, after: null })).toEqual([
      'Clients removed',
      'First name: Ana',
    ])
  })

  it('leaves ids out of what changed, and shows nested values that did change', () => {
    const change = { entity: 'clients', op: 'changed', id: '1', before: { owner_id: 'a', tags: [] } } as const

    expect(changeLines({ ...change, after: { owner_id: 'b', tags: ['vip'] } })).toEqual([
      'Clients changed',
      'Tags: [] → ["vip"]',
    ])
  })
})
