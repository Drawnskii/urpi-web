import { describe, expect, it } from 'vitest'

import type { AgendaAppointment, OpeningHours } from '@/features/bookings/model/booking'
import {
  appointmentEvent,
  classCells,
  classEvent,
  closedEvents,
  closureEvents,
  isOneDay,
  openingTime,
  spanOf,
} from '@/features/calendar/model/calendar-events'
import { filterShown, showOptions } from '@/features/calendar/model/calendar-filter'
import type { Timetable, TimetableSlot } from '@/features/classes/model/classes'

const ZONE = 'America/Guayaquil'
const BEFORE = new Date('2026-11-30T12:00:00Z')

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

function slot(extra: Partial<TimetableSlot> = {}): TimetableSlot {
  return {
    id: 's1',
    class_type_id: 't1',
    weekday: 1,
    start: '19:00:00',
    end: '20:30:00',
    capacity: 20,
    level: null,
    requires: null,
    teacher: 'Carlos',
    room: 'Sala B',
    is_active: true,
    on_date: null,
    days: [{ day: '2026-12-07', taken: 14, pending: 2, change: null }],
    waiting: 0,
    ...extra,
  }
}

function timetable(...slots: TimetableSlot[]): Timetable {
  return { timezone: ZONE, class_types: [{ id: 't1', name: 'Bachata', description: null, is_active: true }], slots }
}

describe('an appointment on the calendar', () => {
  it('is a day and a clock time of the business, titled by its client, never stretched', () => {
    expect(appointmentEvent(appointment(), ZONE, BEFORE)).toMatchObject({
      id: 'appointment:a1',
      title: 'Marta Gómez',
      start: '2026-12-01T09:30:00',
      end: '2026-12-01T10:30:00',
      className: 'appointment-waiting',
      startEditable: true,
      durationEditable: false,
    })
  })

  it.each([
    ['closed', { status: 'COMPLETED' as const }],
    ['cancelled', { status: 'CANCELLED' as const }],
    ['without its service', { service_id: null }],
    ['already started', { day: '2026-11-29' }],
  ])('cannot be dragged when it is %s', (_, extra) => {
    expect(appointmentEvent(appointment(extra), ZONE, BEFORE).startEditable).toBe(false)
  })
})

describe('a class on the calendar', () => {
  const [cell] = classCells(timetable(slot()))

  it('is each day of each slot on the timetable', () => {
    expect(classCells(timetable(slot(), slot({ id: 'off', is_active: false }))).map((each) => each.slot.id)).toEqual(['s1'])
    expect(cell).toMatchObject({ day: '2026-12-07', taken: 14, pending: 2 })
  })

  it('takes the move’s times that day, and can be dragged and stretched from today on', () => {
    const change = { kind: 'MOVED' as const, start: '18:00:00', end: '19:00:00', room: null, reason: null }
    const event = classEvent({ ...cell, change }, timetable(slot()), '2026-12-07')

    expect(event).toMatchObject({
      id: 'class:s1:2026-12-07',
      title: 'Bachata',
      start: '2026-12-07T18:00:00',
      end: '2026-12-07T19:00:00',
      className: 'class-event',
      startEditable: true,
      durationEditable: true,
      extendedProps: { status: 'Moved' },
    })
    expect(classEvent(cell, timetable(slot()), '2026-12-08').startEditable).toBe(false)
  })

  it('is marked while nobody has a seat, and when it is cancelled, when it cannot move', () => {
    const change = { kind: 'CANCELLED' as const, start: null, end: null, room: null, reason: null }
    const event = classEvent({ ...cell, taken: 0, change }, timetable(slot()), '2026-12-01')

    expect(event.className).toBe('class-event class-event-empty class-event-cancelled')
    expect(event.startEditable).toBe(false)
  })
})

describe('what is shown', () => {
  const cells = classCells(timetable(slot(), slot({ id: 's2', teacher: null, room: 'Sala A' })))
  const both = { appointments: true, classes: true }

  it('offers each kind while the business has both, and each teacher and room', () => {
    expect(Object.keys(showOptions(both, cells))).toEqual([
      'all',
      'appointments',
      'classes',
      'teacher:Carlos',
      'room:Sala A',
      'room:Sala B',
    ])
    expect(showOptions({ appointments: true, classes: false }, [])).toEqual({})
  })

  it('narrows to a kind, a teacher or a room', () => {
    const shown = (show?: string) => {
      const result = filterShown(show, [appointment()], cells)
      return [result.appointments.length, result.cells.map((each) => each.slot.id)]
    }

    expect(shown()).toEqual([1, ['s1', 's2']])
    expect(shown('appointments')).toEqual([1, []])
    expect(shown('classes')).toEqual([0, ['s1', 's2']])
    expect(shown('teacher:Carlos')).toEqual([0, ['s1']])
    expect(shown('room:Sala A')).toEqual([0, ['s2']])
  })
})

describe('where something was picked or dropped', () => {
  it('reads the day and the clock times the calendar says, in the business’s zone', () => {
    const picked = { startStr: '2026-12-01T09:30:00-05:00', endStr: '2026-12-01T10:00:00-05:00', allDay: false }

    expect(spanOf(picked)).toEqual({ day: '2026-12-01', start: '09:30:00', end: '10:00:00' })
    expect(spanOf({ startStr: '2026-12-01', endStr: '2026-12-02', allDay: true })).toEqual({ day: '2026-12-01' })
  })

  it('ends a span that reaches midnight on its own day, and knows one that goes into another', () => {
    const late = { startStr: '2026-12-01T23:00:00-05:00', endStr: '2026-12-02T00:00:00-05:00', allDay: false }

    expect(spanOf(late).end).toBe('23:59:00')
    expect([late, { ...late, endStr: '2026-12-02T10:00:00-05:00' }].map(isOneDay)).toEqual([true, false])
    expect(isOneDay({ startStr: '2026-12-01', endStr: '2026-12-02', allDay: true })).toBe(true)
    expect(isOneDay({ startStr: '2026-12-01', endStr: '2026-12-04', allDay: true })).toBe(false)
  })
})

describe('the hours the business is closed', () => {
  const hours: OpeningHours = {
    timezone: ZONE,
    days: [
      { day: '2026-12-01', windows: [{ start: '09:00:00', end: '13:00:00' }, { start: '15:00:00', end: '18:00:00' }] },
      { day: '2026-12-02', windows: [] },
      { day: '2026-12-03', windows: [{ start: '00:00:00', end: '24:00:00' }] },
    ],
  }
  const open = { ...hours, days: hours.days.slice(0, 2) }

  it('shades what each day’s open windows leave', () => {
    expect(closedEvents(hours).map((event) => [event.start, event.end])).toEqual([
      ['2026-12-01T00:00:00', '2026-12-01T09:00:00'],
      ['2026-12-01T13:00:00', '2026-12-01T15:00:00'],
      ['2026-12-01T18:00:00', '2026-12-02T00:00:00'],
      ['2026-12-02T00:00:00', '2026-12-03T00:00:00'],
    ])
  })

  it('names the dates closed all day, not the ones with their own hours', () => {
    const overrides = [
      { day: '2026-12-25', windows: [], reason: 'Navidad' },
      { day: '2026-12-26', windows: [], reason: null },
      { day: '2026-12-31', windows: [{ start: '09:00:00', end: '12:00:00' }], reason: 'Fin de año' },
    ]

    expect(closureEvents(overrides).map((event) => [event.title, event.start])).toEqual([
      ['Closed: Navidad', '2026-12-25'],
      ['Closed', '2026-12-26'],
    ])
  })

  it('opens at the hour the first window, special window, appointment or class starts', () => {
    const special = [{ day: '2026-12-31', windows: [{ start: '06:30:00', end: '12:00:00' }], reason: null }]

    expect(openingTime(hours, [], [])).toBe('00:00:00')
    expect(openingTime(open, [], [])).toBe('09:00:00')
    expect(openingTime(open, [], [{ start: '07:30:00' }])).toBe('07:00:00')
    expect(openingTime(open, special, [])).toBe('06:00:00')
    expect(openingTime(undefined, [], [])).toBe('08:00:00')
  })
})
