import { describe, expect, it } from 'vitest'

import {
  freeTierWarning,
  isNearLimit,
  meterPercent,
  pausedBy,
  type AgentUsage,
  type MessageMeter,
} from '@/features/agent/model/agent-usage'

const meter = (used: number, limit = 1000): MessageMeter => ({
  used,
  limit,
  left: Math.max(limit - used, 0),
  since: '2026-12-01T00:00:00Z',
})

const usage = (freeUsed: number | null, hasCard = false): AgentUsage => ({
  messages: meter(0),
  free_tier: freeUsed === null ? null : meter(freeUsed),
  has_card: hasCard,
  paused: false,
})

describe('a meter', () => {
  it('fills as the messages are used and stops at full', () => {
    expect([0, 612, 1000, 1200].map((used) => meterPercent(meter(used)))).toEqual([0, 61, 100, 100])
  })

  it('is near its limit from 80 percent', () => {
    expect([799, 800, 1000].map((used) => isNearLimit(meter(used)))).toEqual([false, true, true])
  })
})

describe('a paused agent', () => {
  it('is out of plan messages, or else out of the month’s AI budget', () => {
    const paused = (messages: MessageMeter | null): AgentUsage => ({ ...usage(null), messages, paused: true })

    expect(pausedBy(usage(null))).toBeNull()
    expect([paused(meter(1000)), paused(meter(5)), paused(null)].map(pausedBy)).toEqual(['PLAN', 'BUDGET', 'BUDGET'])
  })
})

describe('Meta’s free messages', () => {
  it('warn at 200 left, and call for a payment method once spent', () => {
    expect([700, 800, 999, 1000, 1100].map((used) => freeTierWarning(usage(used)))).toEqual([
      null,
      'RUNNING_OUT',
      'RUNNING_OUT',
      'SPENT',
      'SPENT',
    ])
  })

  it('say nothing to a business with a payment method, or with no number to count for', () => {
    expect(freeTierWarning(usage(1000, true))).toBeNull()
    expect(freeTierWarning(usage(null))).toBeNull()
  })
})
