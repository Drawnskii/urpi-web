import { describe, expect, it } from 'vitest'

import {
  addDays,
  appointmentEvent,
  appointmentTone,
  attendanceOf,
  clientLabel,
  closedEvents,
  hasStarted,
  parseAppointmentsSearch,
  resolveCalendar,
  slotWindow,
  stepDay,
  visibleRange,
} from '@/features/bookings/model/appointment-calendar'
import type { AgendaAppointment, OpeningHours } from '@/features/bookings/model/booking'

function appointment(extra: Partial<AgendaAppointment> = {}): AgendaAppointment {
  return {
    id: 'a1',
    code: 'ABC123',
    client_id: 'c1',
    chat_id: 'chat1',
    service_id: 's1',
    name: 'Corte de cabello',
    day: '2026-12-01',
    start: '09:30:00',
    end: '10:30:00',
    status: 'BOOKED',
    confirmation: 'WAITING',
    notes: null,
    client_name: 'Marta Gómez',
    client_phone_number: '+593971111111',
    ...extra,
  }
}

describe('the address of the calendar', () => {
  it('keeps a known view and a real day', () => {
    expect(parseAppointmentsSearch({ view: 'month', date: '2026-12-05' })).toEqual({ view: 'month', date: '2026-12-05' })
  })

  it('drops what is not a view or a real day', () => {
    expect(parseAppointmentsSearch({ view: 'year', date: '2026-02-30' })).toEqual({ view: undefined, date: undefined })
    expect(parseAppointmentsSearch({ date: 20261205 })).toEqual({ view: undefined, date: undefined })
  })
})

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
})

describe('what an address shows', () => {
  it('opens on the week, and on the agenda on a phone', () => {
    const search = { date: '2026-12-05' }

    expect(resolveCalendar(search, false)).toEqual({ view: 'week', date: '2026-12-05', from: '2026-11-30', to: '2026-12-06' })
    expect(resolveCalendar(search, true).view).toBe('list')
  })

  it('keeps the view the address names, phone or not', () => {
    expect(resolveCalendar({ view: 'month', date: '2026-12-05' }, true).view).toBe('month')
  })

  it('opens on a day when the address names none', () => {
    expect(resolveCalendar({}, false).date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('an appointment on the calendar', () => {
  it('is a day and a clock time of the business, titled by its client', () => {
    expect(appointmentEvent(appointment())).toMatchObject({
      id: 'a1',
      title: 'Marta Gómez',
      start: '2026-12-01T09:30:00',
      end: '2026-12-01T10:30:00',
      className: 'appointment-waiting',
      extendedProps: { appointmentId: 'a1', service: 'Corte de cabello', status: 'Booked' },
    })
  })

  it('is colored by its status, and a booked one by whether the client is coming', () => {
    expect(appointmentTone(appointment())).toBe('waiting')
    expect(appointmentTone(appointment({ confirmation: 'CONFIRMED' }))).toBe('coming')
    expect(appointmentTone(appointment({ confirmation: 'NO_REPLY' }))).toBe('waiting')
    expect(appointmentTone(appointment({ status: 'COMPLETED' }))).toBe('completed')
    expect(appointmentTone(appointment({ status: 'NO_SHOW' }))).toBe('no-show')
    expect(appointmentTone(appointment({ status: 'CANCELLED' }))).toBe('cancelled')
  })

  it('names a client by name, else number, else says it is unknown', () => {
    expect(clientLabel({ client_name: null, client_phone_number: '+593971111111' })).toBe('+593971111111')
    expect(clientLabel({ client_name: null, client_phone_number: null })).toBe('Unknown client')
  })
})

describe('the hours the business is closed', () => {
  const hours: OpeningHours = {
    timezone: 'America/Guayaquil',
    days: [
      { day: '2026-12-01', windows: [{ start: '09:00:00', end: '13:00:00' }, { start: '15:00:00', end: '18:00:00' }] },
      { day: '2026-12-02', windows: [] },
      { day: '2026-12-03', windows: [{ start: '00:00:00', end: '24:00:00' }] },
    ],
  }

  it('shades what each day’s open windows leave', () => {
    const closed = closedEvents(hours).map((event) => [event.start, event.end])

    expect(closed).toEqual([
      ['2026-12-01T00:00:00', '2026-12-01T09:00:00'],
      ['2026-12-01T13:00:00', '2026-12-01T15:00:00'],
      ['2026-12-01T18:00:00', '2026-12-02T00:00:00'],
      ['2026-12-02T00:00:00', '2026-12-03T00:00:00'],
    ])
  })

  it('draws only from the hour the first window or appointment starts to the hour the last ends', () => {
    expect(slotWindow(hours, [])).toEqual({ min: '00:00:00', max: '24:00:00', scroll: '00:00:00' })
    expect(slotWindow({ ...hours, days: hours.days.slice(0, 2) }, [])).toEqual({
      min: '09:00:00',
      max: '18:00:00',
      scroll: '09:00:00',
    })
    expect(slotWindow({ ...hours, days: hours.days.slice(0, 2) }, [{ start: '07:30:00', end: '08:30:00' }])).toMatchObject({
      min: '07:00:00',
      max: '18:00:00',
    })
  })

  it('draws a working day when nothing is known or open', () => {
    expect(slotWindow(undefined, [])).toEqual({ min: '08:00:00', max: '18:00:00', scroll: '08:00:00' })
  })
})

describe('the no-show rate', () => {
  it('counts the closed ones only', () => {
    const rows = [{ status: 'COMPLETED' }, { status: 'COMPLETED' }, { status: 'COMPLETED' }, { status: 'NO_SHOW' }, { status: 'BOOKED' }, { status: 'CANCELLED' }] as const

    expect(attendanceOf([...rows])).toEqual({ completed: 3, noShows: 1, noShowPercent: 25 })
  })

  it('has none while nothing is closed', () => {
    expect(attendanceOf([{ status: 'BOOKED' }]).noShowPercent).toBeNull()
  })
})

describe('whether an appointment started', () => {
  // 15:00 UTC is 10:00 in Guayaquil (UTC-5, no daylight saving)
  const now = new Date('2026-12-05T15:00:00Z')

  it('reads now in the business’s own zone, not the browser’s', () => {
    expect(hasStarted({ day: '2026-12-05', start: '09:59:00' }, 'America/Guayaquil', now)).toBe(true)
    expect(hasStarted({ day: '2026-12-05', start: '10:01:00' }, 'America/Guayaquil', now)).toBe(false)
    expect(hasStarted({ day: '2026-12-05', start: '10:01:00' }, 'Asia/Tokyo', now)).toBe(true) // 00:00 on the 6th there
  })

  it('has not started on a later day', () => {
    expect(hasStarted({ day: '2026-12-06', start: '00:00:00' }, 'America/Guayaquil', now)).toBe(false)
  })
})
