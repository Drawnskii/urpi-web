import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { statsApi } from '@/features/stats/api/stats-api'
import { statsKeys } from '@/features/stats/api/stats-queries'
import {
  addDays,
  changeOf,
  formatChange,
  formatDuration,
  formatMoneyList,
  formatPercent,
  hasActivity,
  periodRange,
  type StatsSummary,
} from '@/features/stats/model/stats'
import { formatMoney } from '@/shared/lib'
import { configureHttp } from '@/shared/api/http-client'

const NOW = new Date(2026, 9, 9, 15, 30) // 9 Oct 2026, the viewer's afternoon

describe('periodRange', () => {
  it('covers the days up to today the viewer sees', () => {
    expect(periodRange('today', NOW)).toEqual({ from: '2026-10-09', to: '2026-10-09' })
    expect(periodRange('7d', NOW)).toEqual({ from: '2026-10-03', to: '2026-10-09' })
    expect(periodRange('30d', NOW)).toEqual({ from: '2026-09-10', to: '2026-10-09' })
    expect(periodRange('month', NOW)).toEqual({ from: '2026-10-01', to: '2026-10-09' })
  })

  it('counts days across a month and a year', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
  })
})

describe('what a card says', () => {
  it('says how much a number moved, and nothing when there was nothing before', () => {
    expect(formatChange(changeOf(15, 10))).toBe('+50%')
    expect(formatChange(changeOf(5, 10))).toBe('-50%')
    expect(formatChange(changeOf(4, 4))).toBe('0%')
    expect(changeOf(3, 0)).toBeNull()
    expect(formatChange(null)).toBeNull()
  })

  it('writes shares and times in short', () => {
    expect(formatPercent(0.756)).toBe('76%')
    expect(formatPercent(null)).toBe('—')
    expect([45, 90, 725, 4000, 200_000].map(formatDuration)).toEqual(['45 s', '2 min', '12 min', '1 h 7 min', '2 d'])
    expect(formatDuration(null)).toBe('—')
  })

  it('lists every currency, the biggest first as the backend sends them', () => {
    expect(formatMoneyList([{ currency: 'EUR', amount: '99.00' }, { currency: 'USD', amount: '30.00' }])).toBe(
      `${formatMoney('99.00', 'EUR')} + ${formatMoney('30.00', 'USD')}`,
    )
    expect(formatMoneyList([])).toBe(formatMoney('0', 'USD'))
  })
})

function quietSummary(): StatsSummary {
  const chats = { conversations: 0, answered_by_agent: null, median_first_reply_seconds: null, agent_messages: 0 }
  const leads = { new: 0, won: 0, lost: 0, win_rate: null, won_value: [] }
  return {
    first_day: '2026-10-09',
    last_day: '2026-10-09',
    previous_first_day: '2026-10-08',
    previous_last_day: '2026-10-08',
    timezone: 'UTC',
    chats: { current: chats, previous: chats },
    new_clients: { current: 0, previous: 0 },
    leads: { current: leads, previous: leads },
    orders: null,
    appointments: null,
    classes: null,
    conversations_per_day: [],
    revenue_per_day: [],
  }
}

describe('hasActivity', () => {
  it('is false for a business nothing has happened to, so the page says what to do first', () => {
    expect(hasActivity(quietSummary())).toBe(false)
  })

  it('is true when something happened in the days or the days before', () => {
    const before = quietSummary()
    before.new_clients.previous = 2
    const orders = { placed: 1, by_status: { PLACED: 1 }, revenue: [] }
    const ordering = { ...quietSummary(), orders: { current: orders, previous: { ...orders, placed: 0 } } }

    expect(hasActivity(before)).toBe(true)
    expect(hasActivity(ordering)).toBe(true)
  })
})

describe('statsApi', () => {
  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async () => new Response(JSON.stringify(quietSummary()), { status: 200 })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('asks for the days by from and to', async () => {
    await statsApi.summary({ from: '2026-10-01', to: '2026-10-09' })

    expect(String(vi.mocked(fetch).mock.calls[0]?.[0])).toContain('/stats/summary?from=2026-10-01&to=2026-10-09')
    expect(statsKeys.summary({ from: 'a', to: 'b' })).toEqual(['stats', 'summary', { from: 'a', to: 'b' }])
  })
})
