import { describe, expect, it } from 'vitest'

import { parseClientsSearch } from '@/features/clients/model/client-filters'

describe('parseClientsSearch', () => {
  it('starts on the first page with no filters', () => {
    expect(parseClientsSearch({})).toEqual({ q: undefined, tag: undefined, page: 1 })
  })

  it('keeps a trimmed search and tag, and a page', () => {
    expect(parseClientsSearch({ q: ' marta ', tag: 'vip', page: 3 })).toEqual({ q: 'marta', tag: 'vip', page: 3 })
  })

  it('reads a number the router parsed as JSON as the text it was', () => {
    expect(parseClientsSearch({ q: 593971111111 }).q).toBe('593971111111')
  })

  it('turns what is malformed into the default, never an error', () => {
    expect(parseClientsSearch({ q: { a: 1 }, tag: '', page: 'x' })).toEqual({ q: undefined, tag: undefined, page: 1 })
    expect(parseClientsSearch({ page: -4 }).page).toBe(1)
    expect(parseClientsSearch({ page: 2.7 }).page).toBe(2)
  })

  it('cuts the text to what the backend takes', () => {
    const parsed = parseClientsSearch({ q: 'x'.repeat(300), tag: 'y'.repeat(100) })

    expect([parsed.q?.length, parsed.tag?.length]).toEqual([100, 30])
  })
})
