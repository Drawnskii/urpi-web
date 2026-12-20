import { describe, expect, it } from 'vitest'

import { overrideHoursLabel, windowsAfterPick, windowsError } from '@/features/tenants/model/schedule-override'

const DAY = [
  { start: '09:00:00', end: '13:00:00' },
  { start: '15:00:00', end: '18:00:00' },
]

describe('a date with its own hours', () => {
  it('says its openings, or that it is closed', () => {
    expect(overrideHoursLabel(DAY)).toBe('09:00–13:00, 15:00–18:00')
    expect(overrideHoursLabel([])).toBe('Closed')
  })

  it('blocks a picked time out of the open hours', () => {
    expect(windowsAfterPick(DAY, '10:00', '11:00')).toEqual([
      { start: '09:00', end: '10:00' },
      { start: '11:00', end: '13:00' },
      { start: '15:00', end: '18:00' },
    ])
    expect(windowsAfterPick(DAY, '12:00', '16:00')).toEqual([
      { start: '09:00', end: '12:00' },
      { start: '16:00', end: '18:00' },
    ])
    expect(windowsAfterPick(DAY, '08:00', '19:00')).toEqual([])
  })

  it('adds a picked time the business was closed at, joining what touches', () => {
    expect(windowsAfterPick(DAY, '19:00', '20:00')).toEqual([
      { start: '09:00', end: '13:00' },
      { start: '15:00', end: '18:00' },
      { start: '19:00', end: '20:00' },
    ])
    expect(windowsAfterPick(DAY, '13:00', '15:00')).toEqual([{ start: '09:00', end: '18:00' }])
    expect(windowsAfterPick([], '10:00', '12:00')).toEqual([{ start: '10:00', end: '12:00' }])
  })

  it('says what is wrong with its openings', () => {
    expect(windowsError([{ start: '09:00', end: '12:00' }])).toBeUndefined()
    expect(windowsError([{ start: '12:00', end: '09:00' }])).toBeDefined()
    expect(windowsError([{ start: '09:00', end: '12:00' }, { start: '11:00', end: '13:00' }])).toBeDefined()
  })
})
