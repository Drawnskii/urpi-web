import { describe, expect, it } from 'vitest'

import { parseCalendarSearch, resolveCalendar } from '@/features/calendar/model/calendar-search'

describe('the address of the calendar', () => {
  it('keeps a known tab and view, a real day and what is shown', () => {
    const search = { tab: 'plans', view: 'month', date: '2026-12-05', show: 'teacher:Marta' }

    expect(parseCalendarSearch(search)).toEqual(search)
  })

  it('drops what is malformed instead of failing', () => {
    const nothing = { tab: undefined, view: undefined, date: undefined, show: undefined }

    expect(parseCalendarSearch({ tab: 'nope', view: 'year', date: '2026-02-30', show: '' })).toEqual(nothing)
    expect(parseCalendarSearch({ tab: 5, date: 20261205, show: 1 })).toEqual(nothing)
  })

  it('opens on the calendar’s week, and on the agenda on a phone', () => {
    const search = { date: '2026-12-05' }

    expect(resolveCalendar(search, false)).toEqual({
      tab: 'calendar',
      view: 'week',
      date: '2026-12-05',
      from: '2026-11-30',
      to: '2026-12-06',
    })
    expect(resolveCalendar(search, true).view).toBe('list')
  })

  it('keeps the view the address names, phone or not, and opens on a day when it names none', () => {
    expect(resolveCalendar({ view: 'month' }, true).view).toBe('month')
    expect(resolveCalendar({}, false).date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
