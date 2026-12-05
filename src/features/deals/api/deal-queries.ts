import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query'

import { COLUMN_PAGE_SIZE, hasMoreCards } from '../model/board'
import type { DealFilters, DealsSearch } from '../model/deal-filters'
import { filtersOf, TABLE_PAGE_SIZE } from '../model/deal-filters'
import { dealApi } from './deal-api'

// deal-cache.ts and the mutations write the cache by these keys: change both together
export const dealKeys = {
  all: ['deals'] as const,
  pipelines: () => [...dealKeys.all, 'pipeline'] as const,
  pipeline: (filters: DealFilters) => [...dealKeys.pipelines(), filters] as const,
  columns: () => [...dealKeys.all, 'column'] as const,
  column: (stageId: string, filters: DealFilters) => [...dealKeys.columns(), stageId, filters] as const,
  tables: () => [...dealKeys.all, 'table'] as const,
  table: (search: DealsSearch) =>
    [...dealKeys.tables(), filtersOf(search), search.sort, search.desc, search.page] as const,
  activities: (dealId: string) => [...dealKeys.all, 'activities', dealId] as const,
  ofClient: (clientId: string) => [...dealKeys.all, 'client', clientId] as const,
  settings: () => [...dealKeys.all, 'settings'] as const,
  openCounts: (clientIds: readonly string[]) => [...dealKeys.all, 'open-counts', ...clientIds] as const,
}

// A client with more deals than this shows the newest
const CLIENT_DEALS_LIMIT = 20

export const dealQueries = {
  // The columns, with the count and value of the deals the filters take in
  pipeline: (filters: DealFilters) =>
    queryOptions({
      queryKey: dealKeys.pipeline(filters),
      queryFn: () => dealApi.getPipeline(filters),
    }),
  // One stage's cards in the order of the board; pages by offset
  column: (stageId: string, filters: DealFilters) =>
    infiniteQueryOptions({
      queryKey: dealKeys.column(stageId, filters),
      queryFn: ({ pageParam }) =>
        dealApi.list({ filters, stageId, limit: COLUMN_PAGE_SIZE, offset: pageParam }),
      initialPageParam: 0,
      getNextPageParam: (_lastPage, pages) => (hasMoreCards(pages) ? pages.length * COLUMN_PAGE_SIZE : undefined),
    }),
  // Every deal as the table shows them: a page, sorted (newest first without a sort)
  table: (search: DealsSearch) =>
    queryOptions({
      queryKey: dealKeys.table(search),
      queryFn: () =>
        dealApi.list({
          filters: filtersOf(search),
          sort: search.sort,
          descending: search.desc,
          limit: TABLE_PAGE_SIZE,
          offset: (search.page - 1) * TABLE_PAGE_SIZE,
        }),
      placeholderData: keepPreviousData, // the old page stays while the next one comes
    }),
  activities: (dealId: string) =>
    queryOptions({
      queryKey: dealKeys.activities(dealId),
      queryFn: () => dealApi.listActivities(dealId),
    }),
  // A client's deals in every stage, newest first: what their chat's info shows
  ofClient: (clientId: string) =>
    queryOptions({
      queryKey: dealKeys.ofClient(clientId),
      queryFn: () => dealApi.list({ filters: {}, clientId, limit: CLIENT_DEALS_LIMIT, offset: 0 }),
    }),
  settings: () => queryOptions({ queryKey: dealKeys.settings(), queryFn: dealApi.getSettings }),
  // Each of those clients' open deals, for a list of clients (at most 100); none asked for, nothing read
  openCounts: (clientIds: readonly string[]) =>
    queryOptions({
      queryKey: dealKeys.openCounts(clientIds),
      queryFn: () => dealApi.countOpen(clientIds),
      enabled: clientIds.length > 0,
    }),
}
