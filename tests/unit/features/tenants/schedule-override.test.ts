import { describe, expect, it } from 'vitest'

import { windowsAfterPick } from '@/features/tenants/model/schedule-override'

const DAY = [
  { start: '09:00:00', end: '13:00:00' },
  { start: '15:00:00', end: '18:00:00' },
]

describe('a date with its own hours', () => {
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
})
