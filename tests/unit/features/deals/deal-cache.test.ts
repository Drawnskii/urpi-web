import { QueryClient, type InfiniteData } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'

import { applyMove, replaceDeal, restoreDeals, snapshotDeals } from '@/features/deals/api/deal-cache'
import { dealKeys } from '@/features/deals/api/deal-queries'
import type { Deal, Stage } from '@/features/deals/model/deal'
import { parseDealsSearch } from '@/features/deals/model/deal-filters'
import { deal, stage } from '@tests/fakes/deals'

const filters = {}
const a = deal('a', 'new')
const b = deal('b', 'new')
const x = deal('x', 'contacted')
const stages: Stage[] = [stage('new', 'OPEN', 2), stage('contacted', 'OPEN', 1), stage('won', 'WON', 0)]

function column(...pages: Deal[][]): InfiniteData<Deal[], number> {
  return { pages, pageParams: pages.map((_, index) => index * 50) }
}

const idsOf = (queryClient: QueryClient, stageId: string) =>
  queryClient.getQueryData<InfiniteData<Deal[], number>>(dealKeys.column(stageId, filters))?.pages.map((page) => page.map((d) => d.id))

describe('the deals cache', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient()
    queryClient.setQueryData(dealKeys.pipeline(filters), stages)
    queryClient.setQueryData(dealKeys.column('new', filters), column([a, b]))
    queryClient.setQueryData(dealKeys.column('contacted', filters), column([x]))
  })

  it('moves a card to a place in another column and moves the counts', () => {
    applyMove(queryClient, a, stages[1], 1)

    expect(idsOf(queryClient, 'new')).toEqual([['b']])
    expect(idsOf(queryClient, 'contacted')).toEqual([['x', 'a']])
    expect(queryClient.getQueryData<Stage[]>(dealKeys.pipeline(filters))?.map((s) => s.deal_count)).toEqual([1, 2, 0])
  })

  it('shows the card in its new stage with that stage’s status', () => {
    applyMove(queryClient, a, stage('won', 'WON'), null)

    // Won isn't loaded (collapsed): nothing to put it in, and it leaves the old column
    expect(idsOf(queryClient, 'new')).toEqual([['b']])
    expect(idsOf(queryClient, 'won')).toBeUndefined()
    applyMove(queryClient, b, stages[1], 0)
    expect(queryClient.getQueryData<InfiniteData<Deal[], number>>(dealKeys.column('contacted', filters))?.pages[0][0]).toMatchObject({
      id: 'b',
      stage_id: 'contacted',
      status: 'OPEN',
    })
  })

  it('puts a card at the bottom without an index', () => {
    applyMove(queryClient, a, stages[1], null)

    expect(idsOf(queryClient, 'contacted')).toEqual([['x', 'a']])
  })

  it('reorders inside a column', () => {
    applyMove(queryClient, a, stages[0], 1)

    expect(idsOf(queryClient, 'new')).toEqual([['b', 'a']])
    expect(queryClient.getQueryData<Stage[]>(dealKeys.pipeline(filters))?.map((s) => s.deal_count)).toEqual([2, 1, 0])
  })

  it('puts everything back from a snapshot', () => {
    const snapshot = snapshotDeals(queryClient)
    applyMove(queryClient, a, stages[1], 0)

    restoreDeals(queryClient, snapshot)

    expect(idsOf(queryClient, 'new')).toEqual([['a', 'b']])
    expect(idsOf(queryClient, 'contacted')).toEqual([['x']])
    expect(queryClient.getQueryData<Stage[]>(dealKeys.pipeline(filters))?.map((s) => s.deal_count)).toEqual([2, 1, 0])
  })

  it('shows the move in the table too', () => {
    const table = parseDealsSearch({ view: 'table' })
    queryClient.setQueryData(dealKeys.table(table), [a, x])

    applyMove(queryClient, a, stages[2], null)

    expect(queryClient.getQueryData<Deal[]>(dealKeys.table(table))?.[0]).toMatchObject({ id: 'a', stage_id: 'won', status: 'WON' })
  })

  it('replaces a deal with the backend’s answer wherever it is', () => {
    const table = parseDealsSearch({ view: 'table' })
    queryClient.setQueryData(dealKeys.table(table), [a, x])

    replaceDeal(queryClient, { ...a, title: 'Renamed', value: '5.00', currency: 'USD' })

    expect(queryClient.getQueryData<InfiniteData<Deal[], number>>(dealKeys.column('new', filters))?.pages[0][0].title).toBe('Renamed')
    expect(queryClient.getQueryData<Deal[]>(dealKeys.table(table))?.[0].title).toBe('Renamed')
    expect(queryClient.getQueryData<InfiniteData<Deal[], number>>(dealKeys.column('contacted', filters))?.pages[0][0].title).toBe('Deal x')
  })
})
