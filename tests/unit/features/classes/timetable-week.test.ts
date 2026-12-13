import { describe, expect, it } from 'vitest'

import type { Timetable, TimetableSlot } from '@/features/classes/model/classes'
import {
  cellsByDay,
  classTypeColor,
  classTypeName,
  parseClassesSearch,
  resolveClasses,
} from '@/features/classes/model/timetable-week'

function slot(id: string, start: string, days: [string, number][], extra: Partial<TimetableSlot> = {}): TimetableSlot {
  return {
    id,
    class_type_id: 't1',
    weekday: 1,
    start,
    end: '21:00:00',
    capacity: 20,
    level: null,
    requires: null,
    teacher: null,
    room: null,
    is_active: true,
    on_date: null,
    days: days.map(([day, taken]) => ({ day, taken, change: null })),
    waiting: 0,
    ...extra,
  }
}

const TIMETABLE: Timetable = {
  timezone: 'America/Guayaquil',
  class_types: [
    { id: 't1', name: 'Bachata', description: null, is_active: true },
    { id: 't2', name: 'Salsa', description: null, is_active: false },
  ],
  slots: [],
}

describe('the week with a class cancelled on one of its days', () => {
  it('keeps the change in its cell, for the grid to show', () => {
    const change = { kind: 'CANCELLED' as const, start: null, end: null, room: null, reason: 'feriado' }
    const cancelled = slot('a', '19:00:00', [['2026-12-07', 0]])
    cancelled.days[0].change = change

    const cells = cellsByDay({ ...TIMETABLE, slots: [cancelled] }, ['2026-12-07', '2026-12-08'])

    expect(cells.get('2026-12-07')?.map((cell) => cell.change)).toEqual([change])
  })
})

describe('the address of the Classes page', () => {
  it('keeps a known tab and a real day', () => {
    expect(parseClassesSearch({ tab: 'plans', week: '2026-12-09' })).toEqual({ tab: 'plans', week: '2026-12-09' })
  })

  it('drops what is malformed instead of failing', () => {
    expect(parseClassesSearch({ tab: 'nope', week: '2026-02-30' })).toEqual({ tab: undefined, week: undefined })
    expect(parseClassesSearch({ tab: 5, week: 7 })).toEqual({ tab: undefined, week: undefined })
  })

  it('shows the timetable and the week of the day, Monday to Sunday', () => {
    const shown = resolveClasses({ week: '2026-12-09' })

    expect(shown.tab).toBe('timetable')
    expect([shown.from, shown.to]).toEqual(['2026-12-07', '2026-12-13'])
    expect(shown.days).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ])
  })
})

describe('the weekly grid', () => {
  const days = ['2026-12-07', '2026-12-08', '2026-12-09']

  it('has every day of the week, with its classes earliest first', () => {
    const cells = cellsByDay(
      {
        ...TIMETABLE,
        slots: [slot('late', '20:00:00', [['2026-12-07', 3]]), slot('early', '08:00:00', [['2026-12-07', 20]])],
      },
      days,
    )

    expect([...cells.keys()]).toEqual(days)
    expect(cells.get('2026-12-07')?.map((cell) => [cell.slot.id, cell.taken])).toEqual([
      ['early', 20],
      ['late', 3],
    ])
    expect(cells.get('2026-12-08')).toEqual([])
  })

  it('leaves out a slot taken off the timetable and a day outside the week', () => {
    const cells = cellsByDay(
      {
        ...TIMETABLE,
        slots: [
          slot('off', '09:00:00', [['2026-12-08', 0]], { is_active: false }),
          slot('next-week', '09:00:00', [['2026-12-14', 0]]),
        ],
      },
      days,
    )

    expect([...cells.values()].flat()).toEqual([])
  })

  it('names a slot by its class type and colors it by the type’s place, round and round', () => {
    expect(classTypeName(TIMETABLE, 't2')).toBe('Salsa')
    expect(classTypeName(TIMETABLE, 'gone')).toBe('Class')
    expect([classTypeColor(TIMETABLE, 't1'), classTypeColor(TIMETABLE, 't2'), classTypeColor(TIMETABLE, 'x')]).toEqual([
      'var(--chart-1)',
      'var(--chart-2)',
      'var(--chart-1)',
    ])
  })
})
