import { describe, expect, it } from 'vitest'

import { addDays, isoWeekday, isRealDay, stepDay, visibleRange } from '@/shared/lib/days'

describe('the days a view shows', () => {
  it('shows one day, a week from its Monday, and a month with the days of its first and last weeks', () => {
    expect(visibleRange('day', '2026-12-05')).toEqual({ from: '2026-12-05', to: '2026-12-05' })
    expect(visibleRange('week', '2026-12-05')).toEqual({ from: '2026-11-30', to: '2026-12-06' })
    expect(visibleRange('week', '2026-12-06')).toEqual({ from: '2026-11-30', to: '2026-12-06' })
    expect(visibleRange('list', '2026-11-30')).toEqual({ from: '2026-11-30', to: '2026-12-06' })
    expect(visibleRange('month', '2026-12-05')).toEqual({ from: '2026-11-30', to: '2027-01-03' })
  })

  it('never asks for more days than the backend allows', () => {
    for (const day of ['2026-02-01', '2026-05-31', '2026-08-01', '2027-02-28']) {
      const { from, to } = visibleRange('month', day)
      const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1
      expect(days).toBeLessThanOrEqual(42)
    }
  })

  it('goes back and forward by a day, a week or a month', () => {
    expect(stepDay('day', '2026-12-31', 1)).toBe('2027-01-01')
    expect(stepDay('week', '2026-12-05', -1)).toBe('2026-11-28')
    expect(stepDay('list', '2026-12-05', 1)).toBe('2026-12-12')
    expect(stepDay('month', '2026-12-31', 1)).toBe('2027-01-01')
    expect(stepDay('month', '2026-01-15', -1)).toBe('2025-12-01')
  })

  it('adds days across a daylight saving change as plain days', () => {
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09')
    expect(addDays('2026-03-01', 31)).toBe('2026-04-01')
  })

  it('knows a real day and its weekday, Monday as 1', () => {
    expect([isRealDay('2026-02-28'), isRealDay('2026-02-30'), isRealDay('tomorrow')]).toEqual([true, false, false])
    expect([isoWeekday('2026-12-07'), isoWeekday('2026-12-13')]).toEqual([1, 7])
  })
})
