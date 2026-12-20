import { describe, expect, it } from 'vitest'

import {
  DAYS,
  checkHours,
  hoursDraftOf,
  hoursInput,
  windowsLabel,
} from '@/features/knowledge/model/hours-form'

describe('the hours form', () => {
  const windows = [
    { day: 1, start: '15:00:00', end: '18:00:00' },
    { day: 1, start: '09:00:00', end: '13:00:00' },
    { day: 6, start: '09:00:00', end: '12:30:00' },
  ]

  it('holds the week Monday first, each day’s windows by start, without seconds', () => {
    const draft = hoursDraftOf(windows)

    expect(DAYS.map(({ name }) => name)[0]).toBe('Monday')
    expect(draft[1]).toEqual([{ start: '09:00', end: '13:00' }, { start: '15:00', end: '18:00' }])
    expect(draft[2]).toEqual([])
    expect(draft[6]).toEqual([{ start: '09:00', end: '12:30' }])
  })

  it('sends the whole week as windows, the closed days with none', () => {
    expect(hoursInput(hoursDraftOf(windows))).toEqual([
      { day: 1, start: '09:00', end: '13:00' },
      { day: 1, start: '15:00', end: '18:00' },
      { day: 6, start: '09:00', end: '12:30' },
    ])
    expect(hoursInput(hoursDraftOf([]))).toEqual([])
  })

  it('refuses a window that does not end after it starts, and windows that overlap', () => {
    const draft = hoursDraftOf(windows)
    draft[2] = [{ start: '10:00', end: '10:00' }]
    draft[3] = [{ start: '09:00', end: '13:00' }, { start: '12:00', end: '14:00' }]
    draft[4] = [{ start: '09:00', end: '13:00' }, { start: '13:00', end: '14:00' }] // touching is fine

    expect(checkHours(draft)).toEqual({ 2: 'A window must end after it starts', 3: 'Windows overlap' })
    expect(checkHours(hoursDraftOf(windows))).toEqual({})
  })

  it('says a day’s hours, or that it is closed', () => {
    expect(windowsLabel([{ start: '09:00', end: '13:00' }, { start: '15:00', end: '18:00' }])).toBe('09:00–13:00, 15:00–18:00')
    expect(windowsLabel([])).toBe('Closed')
  })
})
