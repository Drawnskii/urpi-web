import { describe, expect, it } from 'vitest'

import { classTypeColor, classTypeName } from '@/features/classes/model/class-type'

const TIMETABLE = {
  class_types: [
    { id: 't1', name: 'Bachata', description: null, is_active: true },
    { id: 't2', name: 'Salsa', description: null, is_active: false },
  ],
}

describe('a class type on the calendar', () => {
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
