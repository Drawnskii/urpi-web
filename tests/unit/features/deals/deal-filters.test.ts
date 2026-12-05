import { describe, expect, it } from 'vitest'

import { dealFilterParams, filtersOf, hasFilters, parseDealsSearch } from '@/features/deals/model/deal-filters'

describe('parseDealsSearch', () => {
  it('starts on the board, first page, with nothing filtered', () => {
    expect(parseDealsSearch({})).toEqual({
      view: 'board',
      owner: undefined,
      q: undefined,
      tag: undefined,
      min: undefined,
      max: undefined,
      from: undefined,
      to: undefined,
      sort: undefined,
      desc: undefined,
      page: 1,
    })
  })

  it('reads the view, filters, sort and page of an address', () => {
    const search = parseDealsSearch({
      view: 'table',
      owner: 'member-1',
      q: ' cake ',
      tag: 'vip',
      min: '10.5',
      max: '300',
      from: '2026-11-01',
      to: '2026-11-30',
      sort: 'VALUE',
      desc: true,
      page: 3,
    })

    expect(search).toMatchObject({
      view: 'table',
      owner: 'member-1',
      q: 'cake',
      tag: 'vip',
      min: '10.5',
      max: '300',
      from: '2026-11-01',
      to: '2026-11-30',
      sort: 'VALUE',
      desc: true,
      page: 3,
    })
  })

  it('reads what the router made a number of', () => {
    // ?q=123&min=5 arrive as numbers: the router reads values that look like JSON as JSON
    expect(parseDealsSearch({ q: 123, min: 5, max: 7.5 })).toMatchObject({ q: '123', min: '5', max: '7.5' })
  })

  it('turns a malformed value into the default, not an error', () => {
    expect(
      parseDealsSearch({
        view: 'kanban',
        min: 'a lot',
        max: '1.234',
        from: 'tomorrow',
        to: '2026-13',
        sort: 'POSITION',
        desc: 'yes',
        page: -2,
        q: {},
      }),
    ).toMatchObject({
      view: 'board',
      min: undefined,
      max: undefined,
      from: undefined,
      to: undefined,
      sort: undefined,
      desc: undefined,
      page: 1,
      q: undefined,
    })
    expect(parseDealsSearch({ page: 'two' }).page).toBe(1)
    expect(parseDealsSearch({ page: 2.9 }).page).toBe(2)
  })

  it('has no direction without a sort', () => {
    expect(parseDealsSearch({ desc: true }).desc).toBeUndefined()
  })

  it('cuts a search at the backend’s limits', () => {
    expect(parseDealsSearch({ q: 'x'.repeat(200) }).q).toHaveLength(100)
    expect(parseDealsSearch({ tag: 'y'.repeat(50) }).tag).toHaveLength(30)
  })
})

describe('filters', () => {
  const search = parseDealsSearch({ view: 'table', q: 'cake', min: '5', page: 2, sort: 'TITLE' })

  it('are what narrows the deals: not the view, sort or page', () => {
    expect(filtersOf(search)).toEqual({
      owner: undefined,
      q: 'cake',
      tag: undefined,
      min: '5',
      max: undefined,
      from: undefined,
      to: undefined,
    })
  })

  it('say whether any is set', () => {
    expect(hasFilters(search)).toBe(true)
    expect(hasFilters(parseDealsSearch({ view: 'table', page: 4, sort: 'TITLE', desc: true }))).toBe(false)
    expect(hasFilters({})).toBe(false)
  })

  it('go to the backend by its names', () => {
    expect(dealFilterParams({ owner: 'm', q: 'cake', tag: 'vip', min: '1', max: '2', from: '2026-11-01', to: '2026-11-30' })).toEqual({
      owner_member_id: 'm',
      search: 'cake',
      tag: 'vip',
      min_value: '1',
      max_value: '2',
      close_from: '2026-11-01',
      close_to: '2026-11-30',
    })
  })
})
