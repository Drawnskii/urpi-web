import { t } from '@/shared/i18n'

import type { ClassCell } from './calendar-events'

// "Show": everything, one kind, or one teacher's or room's classes

const TEACHER = 'teacher:'
const ROOM = 'room:'

// The choices worth offering: the kinds while the business has both, and each teacher and room of the classes. Empty:
// there is nothing to narrow
export function showOptions(modules: { appointments: boolean; classes: boolean }, cells: ClassCell[]) {
  const named = (prefix: string, label: string, names: (string | null)[]) =>
    [...new Set(names.filter((name) => name !== null))].sort().map((name) => [`${prefix}${name}`, `${label}: ${name}`])
  const narrower = [
    ...(modules.appointments && modules.classes
      ? [
          ['appointments', t('Appointments')],
          ['classes', t('Classes')],
        ]
      : []),
    ...named(TEACHER, t('Teacher'), cells.map((cell) => cell.slot.teacher)),
    ...named(ROOM, t('Room'), cells.map((cell) => cell.slot.room)),
  ]
  return narrower.length === 0 ? {} : (Object.fromEntries([['all', t('Everything')], ...narrower]) as Record<string, string>)
}

// What a choice leaves on the calendar. A teacher or a room has classes only
export function filterShown<Appointment>(show: string | undefined, appointments: Appointment[], cells: ClassCell[]) {
  if (show === 'appointments') return { appointments, cells: [] }
  if (show === 'classes') return { appointments: [], cells }
  if (show?.startsWith(TEACHER)) {
    return { appointments: [], cells: cells.filter((cell) => cell.slot.teacher === show.slice(TEACHER.length)) }
  }
  if (show?.startsWith(ROOM)) {
    return { appointments: [], cells: cells.filter((cell) => cell.slot.room === show.slice(ROOM.length)) }
  }
  return { appointments, cells }
}
