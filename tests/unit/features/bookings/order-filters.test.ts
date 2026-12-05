import { describe, expect, it } from 'vitest'

import {
  filtersOf,
  hasFilters,
  orderFilterParams,
  parseOrdersSearch,
} from '@/features/bookings/model/order-filters'

const ID = '0197b3a8-4c1e-7a21-9f3d-5b6c7d8e9f01'

describe('parseOrdersSearch', () => {
  it('starts on the first page, soonest due first, with no filters', () => {
    expect(parseOrdersSearch({})).toEqual({
      status: undefined,
      q: undefined,
      client: undefined,
      from: undefined,
      to: undefined,
      min: undefined,
      max: undefined,
      sort: undefined,
      desc: undefined,
      page: 1,
    })
  })

  it('keeps what it understands', () => {
    expect(
      parseOrdersSearch({
        status: 'PLACED',
        q: ' torta ',
        client: ID,
        from: '2026-12-01',
        to: '2026-12-31',
        min: '10.50',
        max: '200',
        sort: 'TOTAL',
        desc: true,
        page: '3',
      }),
    ).toEqual({
      status: 'PLACED',
      q: 'torta',
      client: ID,
      from: '2026-12-01',
      to: '2026-12-31',
      min: '10.50',
      max: '200',
      sort: 'TOTAL',
      desc: true,
      page: 3,
    })
  })

  it('turns what is malformed into the default instead of an error', () => {
    const parsed = parseOrdersSearch({
      status: 'DRAFT', // members never see drafts
      client: 'not-an-id',
      from: '12/01/2026',
      to: '2026-12-1',
      min: '-5',
      max: '1e3',
      sort: 'STATUS',
      desc: true, // no sort: nothing to reverse
      page: '-2',
    })

    expect(parsed).toEqual(parseOrdersSearch({}))
  })

  it('reads a number that looks like JSON as the text it was', () => {
    expect(parseOrdersSearch({ q: 593, min: 12 })).toMatchObject({ q: '593', min: '12' })
  })

  it('cuts a search at the backend’s length', () => {
    expect(parseOrdersSearch({ q: 'x'.repeat(300) }).q).toHaveLength(100)
  })
})

describe('the filters of a search', () => {
  it('leave the sort and the page out', () => {
    const search = parseOrdersSearch({ status: 'READY', sort: 'DUE', desc: true, page: 4 })

    expect(filtersOf(search)).toEqual({ status: 'READY', q: undefined, client: undefined, from: undefined, to: undefined, min: undefined, max: undefined })
    expect(hasFilters(search)).toBe(true)
    expect(hasFilters(parseOrdersSearch({ sort: 'DUE', page: 4 }))).toBe(false)
  })

  it('go to the backend by its own names', () => {
    expect(orderFilterParams({ status: 'PLACED', q: 'pan', client: ID, from: '2026-12-01', to: '2026-12-02', min: '1', max: '2' })).toEqual({
      status: 'PLACED',
      search: 'pan',
      client_id: ID,
      due_from: '2026-12-01',
      due_to: '2026-12-02',
      min_total: '1',
      max_total: '2',
    })
  })
})
