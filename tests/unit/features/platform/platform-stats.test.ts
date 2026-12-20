import { describe, expect, it } from 'vitest'

import {
  failureLabel,
  formatBytes,
  formatLatency,
  platformRange,
} from '@/features/platform/model/platform-stats'

describe('platformRange', () => {
  it('ends today and goes back the days of the period, today included', () => {
    expect(platformRange('7d', '2026-12-20')).toEqual({ from: '2026-12-14', to: '2026-12-20' })
    expect(platformRange('30d', '2026-12-20')).toEqual({ from: '2026-11-21', to: '2026-12-20' })
  })

  it('crosses a year', () => {
    expect(platformRange('90d', '2027-01-10')).toEqual({ from: '2026-10-13', to: '2027-01-10' })
  })
})

describe('formatBytes', () => {
  it('uses decimal units, as the bucket bills them', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(999)).toBe('999 B')
    expect(formatBytes(1_500)).toBe('1.5 KB')
    expect(formatBytes(320_000)).toBe('320 KB')
    expect(formatBytes(2_000_000_000)).toBe('2 GB')
    expect(formatBytes(1_234_000_000_000)).toBe('1.2 TB')
  })
})

describe('failureLabel', () => {
  it('words a reason code', () => {
    expect(failureLabel('RATE_LIMITED')).toBe('Rate limited')
    expect(failureLabel('OUTSIDE_WINDOW')).toBe('Outside window')
  })
})

describe('formatLatency', () => {
  it('says milliseconds under a second and seconds above', () => {
    expect(formatLatency(null)).toBe('—')
    expect(formatLatency(850)).toBe('850 ms')
    expect(formatLatency(2_400)).toBe('2.4 s')
  })
})
