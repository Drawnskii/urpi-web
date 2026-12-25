import {
  appointmentTone,
  clientLabel,
  hasStarted,
  TONE_LABELS,
  type AgendaAppointment,
  type AppointmentTone,
  type OpeningHours,
} from '@/features/bookings'
import { classTypeColor, classTypeName, type DayChange, type Timetable, type TimetableSlot } from '@/features/classes'
import type { ScheduleOverrideDay } from '@/features/tenants'
import { t } from '@/shared/i18n'
import { addDays, timeOfMinutes } from '@/shared/lib'

// What is on the calendar, as FullCalendar takes it. Every time is a day and a clock time in the business's zone, which
// the calendar is set to, so the browser's zone changes nothing

// One class on one day it meets
export interface ClassCell {
  slot: TimetableSlot
  day: string
  taken: number
  pending: number // of the taken, not confirmed yet
  change: DayChange | null // cancelled or moved that day
}

// What an event carries, told apart by its kind: what a click or a drag acts on
export type CalendarItem =
  | { kind: 'appointment'; appointment: AgendaAppointment }
  | { kind: 'class'; cell: ClassCell; name: string; stripe: string }

// Where something was dropped or picked: the day and, on the views with hours, the clock times (HH:MM:SS)
export interface CalendarSpan {
  day: string
  start?: string
  end?: string
}

// The classes of the range, on the days they meet: only the slots on the timetable
export function classCells(timetable: Timetable): ClassCell[] {
  return timetable.slots
    .filter((slot) => slot.is_active)
    .flatMap((slot) => slot.days.map(({ day, taken, pending, change }) => ({ slot, day, taken, pending, change })))
}

// When a class is on a day: the move's times, or the slot's own
export function cellTimes({ slot, change }: ClassCell) {
  return change?.start && change.end ? { start: change.start, end: change.end } : { start: slot.start, end: slot.end }
}

// The colors of each tone, on the app's tokens so light and dark follow the app
export const TONE_COLORS: Record<AppointmentTone, { color: string; contrastColor: string }> = {
  waiting: { color: 'var(--primary)', contrastColor: 'var(--primary-foreground)' },
  coming: { color: 'var(--secondary)', contrastColor: 'var(--secondary-foreground)' },
  completed: {
    color: 'color-mix(in oklab, var(--muted-foreground) 30%, var(--background))',
    contrastColor: 'var(--foreground)',
  },
  'no-show': { color: 'var(--destructive)', contrastColor: 'var(--destructive-foreground)' },
  cancelled: { color: 'var(--muted)', contrastColor: 'var(--muted-foreground)' },
}

// An appointment: filled with its status's color. It can be dragged while it is booked, still ahead and its service
// still in the catalog (the free times are the service's); never stretched, its length is the service's too
export function appointmentEvent(appointment: AgendaAppointment, timezone: string, now: Date) {
  const tone = appointmentTone(appointment)
  const movable =
    appointment.status === 'BOOKED' && appointment.service_id !== null && !hasStarted(appointment, timezone, now)
  return {
    id: `appointment:${appointment.id}`,
    title: clientLabel(appointment),
    start: `${appointment.day}T${appointment.start}`,
    end: `${appointment.day}T${appointment.end}`,
    ...TONE_COLORS[tone],
    className: `appointment-${tone}`,
    startEditable: movable,
    durationEditable: false,
    extendedProps: { item: { kind: 'appointment', appointment } satisfies CalendarItem, status: TONE_LABELS[tone] },
  }
}

// A class on a day: a card with its class type's stripe, dashed while nobody has a seat, struck through when it is
// cancelled. It can be dragged and stretched from today on
export function classEvent(cell: ClassCell, timetable: Timetable, today: string) {
  const { start, end } = cellTimes(cell)
  const cancelled = cell.change?.kind === 'CANCELLED'
  const movable = !cancelled && cell.day >= today
  const name = classTypeName(timetable, cell.slot.class_type_id)
  const stripe = classTypeColor(timetable, cell.slot.class_type_id)
  return {
    id: `class:${cell.slot.id}:${cell.day}`,
    title: name,
    start: `${cell.day}T${start}`,
    end: `${cell.day}T${end}`,
    color: stripe,
    contrastColor: 'var(--card-foreground)',
    display: 'block', // the card in a month too: no dot taking its room
    className: ['class-event', cell.taken === 0 && 'class-event-empty', cancelled && 'class-event-cancelled']
      .filter(Boolean)
      .join(' '),
    startEditable: movable,
    durationEditable: movable,
    extendedProps: {
      item: { kind: 'class', cell, name, stripe } satisfies CalendarItem,
      status: cancelled ? t('Cancelled##fem') : cell.change ? t('Moved') : '',
    },
  }
}

// A span as the calendar says it: "2026-12-01T09:30:00-05:00" both ends, or whole days' dates, the end just past it
interface LibrarySpan {
  startStr: string
  endStr: string
  allDay: boolean
}

// Its day and clock times. One that ends at midnight ends that day, at its last minute
export function spanOf({ startStr, endStr, allDay }: LibrarySpan): CalendarSpan {
  const day = startStr.slice(0, 10)
  if (allDay) return { day }
  const end = endStr.slice(11, 19) || undefined
  return { day, start: startStr.slice(11, 19), end: end === '00:00:00' ? '23:59:00' : end }
}

// Whether it stays on one day: what a dialog can start from
export function isOneDay({ startStr, endStr, allDay }: LibrarySpan) {
  const day = startStr.slice(0, 10)
  const next = addDays(day, 1)
  if (allDay) return endStr.slice(0, 10) === next
  return endStr.slice(0, 10) === day || endStr.slice(0, 19) === `${next}T00:00:00`
}

const MINUTES_IN_DAY = 24 * 60

function minutesOf(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// The hours closed for appointments, as background events that shade the calendar: what each day's open windows leave
export function closedEvents(hours: OpeningHours) {
  return hours.days.flatMap(({ day, windows }) => {
    const spans: [number, number][] = []
    let cursor = 0
    for (const window of [...windows].sort((a, b) => a.start.localeCompare(b.start))) {
      if (minutesOf(window.start) > cursor) spans.push([cursor, minutesOf(window.start)])
      cursor = Math.max(cursor, minutesOf(window.end))
    }
    if (cursor < MINUTES_IN_DAY) spans.push([cursor, MINUTES_IN_DAY])
    return spans.map(([from, to]) => ({
      start: `${day}T${timeOfMinutes(from)}:00`,
      end: to === MINUTES_IN_DAY ? `${addDays(day, 1)}T00:00:00` : `${day}T${timeOfMinutes(to)}:00`,
      display: 'background' as const,
    }))
  })
}

// The dates closed all day (holidays), shaded and named, for every business: classes don't meet on them either
export function closureEvents(overrides: ScheduleOverrideDay[]) {
  return overrides
    .filter(({ windows }) => windows.length === 0)
    .map(({ day, reason }) => ({
      title: reason ? t('Closed: {reason}', { reason }) : t('Closed'),
      start: day,
      allDay: true, // the month shades only whole days
      display: 'background' as const,
    }))
}

// The time the day views open at: the hour the earliest open window, appointment or class starts, or a working day's.
// The whole day is drawn: the rest is a scroll away
export function openingTime(
  hours: OpeningHours | undefined,
  overrides: ScheduleOverrideDay[],
  taken: { start: string }[],
) {
  const weekly = hours?.days.flatMap((day) => day.windows) ?? []
  const spans = [...weekly, ...overrides.flatMap((each) => each.windows), ...taken]
  if (spans.length === 0) return '08:00:00'
  const first = Math.min(...spans.map((span) => minutesOf(span.start)))
  return `${timeOfMinutes(first - (first % 60))}:00`
}
