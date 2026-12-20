import { http } from '@/shared/api'

import type { DayRange, StatsSummary } from '../model/stats'
import type { UsageSummary } from '../model/usage'

export const statsApi = {
  // Every member reads it. 422 InvalidDayRangeError: backwards or over a year
  summary: ({ from, to }: DayRange) => http<StatsSummary>('/stats/summary', { params: { from, to } }),
  // Owners only (403 MissingPermissionError)
  usage: ({ from, to }: DayRange) => http<UsageSummary>('/usage', { params: { from, to } }),
}
