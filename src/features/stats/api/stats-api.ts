import { http } from '@/shared/api'

import type { DayRange, StatsSummary } from '../model/stats'

export const statsApi = {
  // Every member reads it. 422 InvalidDayRangeError: backwards or over a year
  summary: ({ from, to }: DayRange) => http<StatsSummary>('/stats/summary', { params: { from, to } }),
}
