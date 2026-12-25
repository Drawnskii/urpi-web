import { t } from '@/shared/i18n'

import type { Timetable } from './classes'

// The class type's name, for a slot (the type may be switched off, but never gone)
export function classTypeName(timetable: Pick<Timetable, 'class_types'>, classTypeId: string) {
  return timetable.class_types.find((type) => type.id === classTypeId)?.name ?? t('Class')
}

// A class type's stripe on the calendar: the app's chart colors, round and round, by its place among the types
export function classTypeColor(timetable: Pick<Timetable, 'class_types'>, classTypeId: string) {
  const index = Math.max(timetable.class_types.findIndex((type) => type.id === classTypeId), 0)
  return `var(--chart-${(index % 5) + 1})`
}
