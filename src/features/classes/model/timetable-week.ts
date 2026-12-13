import { addDays, isRealDay, todayIn, visibleRange } from '@/features/bookings'

import type { DayChange, Timetable, TimetableSlot } from './classes'

// What the Classes page keeps in its address: its tab, and the week the timetable shows
export type ClassesTab = 'timetable' | 'plans' | 'enrollments'

export const CLASSES_TABS: { value: ClassesTab; label: string }[] = [
  { value: 'timetable', label: 'Timetable' },
  { value: 'plans', label: 'Plans' },
  { value: 'enrollments', label: 'Enrollments' },
]

export interface ClassesSearch {
  tab?: ClassesTab // none: the timetable
  week?: string // YYYY-MM-DD, any day of the week shown; none: this one
}

// The route's validateSearch: a malformed value becomes the default, not an error
export function parseClassesSearch(search: Record<string, unknown>): ClassesSearch {
  const tab = CLASSES_TABS.find((candidate) => candidate.value === search.tab)?.value
  const week = typeof search.week === 'string' && isRealDay(search.week) ? search.week : undefined
  return { tab, week }
}

// What the page shows for an address: the tab, the day it is on (today, in the browser's zone until the business's is
// known), and the seven days of its week. The route's loader and the page both ask it
export function resolveClasses(search: ClassesSearch) {
  const week = search.week ?? todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const { from, to } = visibleRange('week', week)
  return { tab: search.tab ?? 'timetable', week, from, to, days: Array.from({ length: 7 }, (_, i) => addDays(from, i)) }
}

// One class on one day of the grid, with the seats taken then
export interface GridCell {
  slot: TimetableSlot
  day: string
  taken: number
  change: DayChange | null // cancelled or moved that day
}

// The week's classes by day, earliest first: only the slots on the timetable, and only on the days they meet (a closed
// day has none). Every day of the week has an entry, so the grid has its seven columns
export function cellsByDay(timetable: Timetable, days: string[]) {
  const cells = new Map<string, GridCell[]>(days.map((day) => [day, []]))
  for (const slot of timetable.slots) {
    if (!slot.is_active) continue
    for (const { day, taken, change } of slot.days) cells.get(day)?.push({ slot, day, taken, change })
  }
  for (const list of cells.values()) list.sort((a, b) => a.slot.start.localeCompare(b.slot.start))
  return cells
}

// The class type's name, for a slot (the type may be switched off, but never gone)
export function classTypeName(timetable: Pick<Timetable, 'class_types'>, classTypeId: string) {
  return timetable.class_types.find((type) => type.id === classTypeId)?.name ?? 'Class'
}

// A class type's stripe on the grid: the app's chart colors, round and round, by its place among the types
export function classTypeColor(timetable: Pick<Timetable, 'class_types'>, classTypeId: string) {
  const index = Math.max(timetable.class_types.findIndex((type) => type.id === classTypeId), 0)
  return `var(--chart-${(index % 5) + 1})`
}
