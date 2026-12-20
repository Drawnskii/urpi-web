import { describe, expect, it } from 'vitest'

import { timeLabel, timeOfMinutes, timeOptions, windowsError, windowsLabel } from '@/shared/lib/times'

describe('how a time of day is told', () => {
  it('drops the seconds, and counts from midnight', () => {
    expect(timeLabel('19:00:00')).toBe('19:00')
    expect([timeOfMinutes(0), timeOfMinutes(570), timeOfMinutes(1440)]).toEqual(['00:00', '09:30', '24:00'])
  })

  it('says a day’s windows, or that it is closed', () => {
    const windows = [{ start: '09:00:00', end: '13:00:00' }, { start: '15:00', end: '18:00' }]

    expect(windowsLabel(windows)).toBe('09:00–13:00, 15:00–18:00')
    expect(windowsLabel([])).toBe('Closed')
  })

  it('refuses a window that does not end after it starts, and windows that overlap', () => {
    expect(windowsError([{ start: '10:00', end: '10:00' }])).toBe('A window must end after it starts')
    expect(windowsError([{ start: '12:00', end: '14:00' }, { start: '09:00', end: '13:00' }])).toBe('Windows overlap')
    expect(windowsError([{ start: '09:00', end: '13:00' }, { start: '13:00', end: '14:00' }])).toBeUndefined() // touching
  })
})

describe('the times a list offers', () => {
  it('are every half hour and the end of the day', () => {
    const options = timeOptions('09:00')

    expect(options).toHaveLength(49)
    expect(options.slice(0, 3)).toEqual(['00:00', '00:30', '01:00'])
    expect(options.at(-1)).toBe('23:59')
  })

  it('can be closer together', () => {
    expect(timeOptions('09:00', 15).slice(0, 3)).toEqual(['00:00', '00:15', '00:30'])
  })

  it('keep a chosen time between two, in its place', () => {
    const options = timeOptions('06:45')

    expect(options.slice(options.indexOf('06:45') - 1, options.indexOf('06:45') + 2)).toEqual(['06:30', '06:45', '07:00'])
  })
})
