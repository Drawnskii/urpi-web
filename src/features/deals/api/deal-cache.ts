import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query'

import { inStage, insertDeal, movedCounts, removeDeal } from '../model/board'
import type { Deal, Stage } from '../model/deal'
import { dealKeys } from './deal-queries'

type Column = InfiniteData<Deal[], number>
type Snapshot = [QueryKey, unknown][]

// A column's key is [..., 'column', stageId, filters]
const stageOfColumn = (key: QueryKey) => key[2] as string

// The cache as it is now, to put back when a move is refused
export function snapshotDeals(queryClient: QueryClient): Snapshot {
  return queryClient.getQueriesData({ queryKey: dealKeys.all })
}

export function restoreDeals(queryClient: QueryClient, snapshot: Snapshot) {
  for (const [key, data] of snapshot) queryClient.setQueryData(key, data)
}

// Shows a move before the backend answers: the card leaves its column and enters the other at that index (the
// end without one), and the counts follow. The positions are the backend's to make, so nothing here uses them.
// A column that isn't loaded (Won and Lost, collapsed) has nothing to change
export function applyMove(queryClient: QueryClient, deal: Deal, stage: Stage, index: number | null) {
  const moved = inStage(deal, stage)
  for (const [key, column] of queryClient.getQueriesData<Column>({ queryKey: dealKeys.columns() })) {
    if (!column) continue
    const stageId = stageOfColumn(key)
    if (stageId === deal.stage_id) {
      queryClient.setQueryData<Column>(key, { ...column, pages: removeDeal(column.pages, deal.id) })
    }
    if (stageId === stage.id) {
      const without = removeDeal(column.pages, deal.id)
      const at = index ?? without.reduce((count, page) => count + page.length, 0)
      queryClient.setQueryData<Column>(key, { ...column, pages: insertDeal(without, moved, at) })
    }
  }
  replaceInTables(queryClient, moved)
  queryClient.setQueriesData<Stage[]>({ queryKey: dealKeys.pipelines() }, (stages) =>
    stages && movedCounts(stages, deal.stage_id, stage.id),
  )
}

// The deal as the backend answered, wherever the cache holds it
export function replaceDeal(queryClient: QueryClient, deal: Deal) {
  queryClient.setQueriesData<Column>({ queryKey: dealKeys.columns() }, (column) =>
    column && { ...column, pages: column.pages.map((page) => page.map((card) => (card.id === deal.id ? deal : card))) },
  )
  replaceInTables(queryClient, deal)
}

function replaceInTables(queryClient: QueryClient, deal: Deal) {
  queryClient.setQueriesData<Deal[]>({ queryKey: dealKeys.tables() }, (rows) =>
    rows?.map((row) => (row.id === deal.id ? deal : row)),
  )
}
