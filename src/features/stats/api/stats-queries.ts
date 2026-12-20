import { queryOptions } from '@tanstack/react-query'

import type { DayRange } from '../model/stats'
import { statsApi } from './stats-api'

export const statsKeys = {
  all: ['stats'] as const,
  summary: (range: DayRange) => [...statsKeys.all, 'summary', range] as const,
  usage: (range: DayRange) => [...statsKeys.all, 'usage', range] as const,
}

// The numbers move all day, but a dashboard is read, not watched: a minute of staleness is fine
export const statsQueries = {
  summary: (range: DayRange) =>
    queryOptions({ queryKey: statsKeys.summary(range), queryFn: () => statsApi.summary(range), staleTime: 60_000 }),
  usage: (range: DayRange) =>
    queryOptions({ queryKey: statsKeys.usage(range), queryFn: () => statsApi.usage(range), staleTime: 60_000 }),
}
