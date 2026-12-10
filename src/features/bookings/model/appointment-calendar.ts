import type { AgendaAppointment, OpeningHours } from './booking'

// What the Appointments page keeps in its address: the view and the day it is on
export type CalendarView = 'day' | 'week' | 'month' | 'list'

export interface AppointmentsSearch {
  view?: CalendarView // none: the week, and the agenda on a phone
  date?: string // YYYY-MM-DD, any day of what is shown; none: today
}

export const CALENDAR_VIEWS: { value: CalendarView; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'list', label: 'Agenda' },
]

// FullCalendar's name for each view: the agenda is the week as a list
export const FULLCALENDAR_VIEWS: Record<CalendarView, string> = {
  day: 'timeGridDay',
  week: 'timeGridWeek',
  month: 'dayGridMonth',
  list: 'listWeek',
}

const DAY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000

// A day as a number of days, in UTC: day arithmetic that no time zone or daylight saving change can bend
function toDays(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return Date.UTC(year, month - 1, date) / DAY_MS
}

function fromDays(days: number) {
  return new Date(days * DAY_MS).toISOString().slice(0, 10)
}

export function isRealDay(value: string) {
  return DAY.test(value) && fromDays(toDays(value)) === value
}

export function addDays(day: string, days: number) {
  return fromDays(toDays(day) + days)
}

// The route's validateSearch: a malformed value becomes the default, not an error
export function parseAppointmentsSearch(search: Record<string, unknown>): AppointmentsSearch {
  const view = CALENDAR_VIEWS.find((candidate) => candidate.value === search.view)?.value
  const date = typeof search.date === 'string' && isRealDay(search.date) ? search.date : undefined
  return { view, date }
}

// Monday of the week the day is in
function startOfWeek(day: string) {
  const weekday = new Date(toDays(day) * DAY_MS).getUTCDay() // 0 is Sunday
  return addDays(day, -((weekday + 6) % 7))
}

function startOfMonth(day: string) {
  return `${day.slice(0, 7)}-01`
}

function endOfMonth(day: string) {
  const [year, month] = day.split('-').map(Number)
  return fromDays(Date.UTC(year, month, 1) / DAY_MS - 1)
}

// The days a view shows, first and last included: a month with the days of its first and last weeks
export function visibleRange(view: CalendarView, day: string) {
  switch (view) {
    case 'day':
      return { from: day, to: day }
    case 'week':
    case 'list':
      return { from: startOfWeek(day), to: addDays(startOfWeek(day), 6) }
    case 'month':
      return { from: startOfWeek(startOfMonth(day)), to: addDays(startOfWeek(endOfMonth(day)), 6) }
  }
}

// The day Previous (-1) and Next (+1) go to: a day, a week or a month later
export function stepDay(view: CalendarView, day: string, direction: -1 | 1) {
  if (view === 'day') return addDays(day, direction)
  if (view === 'month') {
    const [year, month] = startOfMonth(day).split('-').map(Number)
    return fromDays(Date.UTC(year, month - 1 + direction, 1) / DAY_MS)
  }
  return addDays(day, 7 * direction)
}

const monthFormat = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dayWithYearFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const fullDayFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function utc(day: string) {
  return new Date(toDays(day) * DAY_MS)
}

// "December 2026", "7 – 13 Dec 2026", "Monday, 7 December 2026": what the toolbar says it is showing
export function rangeLabel(view: CalendarView, day: string) {
  if (view === 'month') return monthFormat.format(utc(day))
  if (view === 'day') return fullDayFormat.format(utc(day))
  const { from, to } = visibleRange(view, day)
  return `${dayFormat.format(utc(from))} – ${dayWithYearFormat.format(utc(to))}`
}

// How an appointment is colored: its status, and for a booked one whether the client said they're coming
type AppointmentTone = 'waiting' | 'coming' | 'completed' | 'no-show' | 'cancelled'

export const TONE_LABELS: Record<AppointmentTone, string> = {
  waiting: 'Booked',
  coming: 'Booked, coming',
  completed: 'Completed',
  'no-show': 'No show',
  cancelled: 'Cancelled',
}

export function appointmentTone(appointment: Pick<AgendaAppointment, 'status' | 'confirmation'>): AppointmentTone {
  switch (appointment.status) {
    case 'COMPLETED':
      return 'completed'
    case 'NO_SHOW':
      return 'no-show'
    case 'CANCELLED':
      return 'cancelled'
    case 'BOOKED':
      return appointment.confirmation === 'CONFIRMED' ? 'coming' : 'waiting'
  }
}

// Who it's with, for an event's title
export function clientLabel(appointment: Pick<AgendaAppointment, 'client_name' | 'client_phone_number'>) {
  return appointment.client_name ?? appointment.client_phone_number ?? 'Unknown client'
}

// The colors of each tone, on the app's tokens so light and dark follow the app
const TONE_COLORS: Record<AppointmentTone, { color: string; contrastColor: string }> = {
  waiting: { color: 'var(--primary)', contrastColor: 'var(--primary-foreground)' },
  coming: { color: 'var(--secondary)', contrastColor: 'var(--secondary-foreground)' },
  completed: {
    color: 'color-mix(in oklab, var(--muted-foreground) 30%, var(--background))',
    contrastColor: 'var(--foreground)',
  },
  'no-show': { color: 'var(--destructive)', contrastColor: 'var(--destructive-foreground)' },
  cancelled: { color: 'var(--muted)', contrastColor: 'var(--muted-foreground)' },
}

// FullCalendar's event for an appointment. A day and a clock time in the business's zone, which the calendar is set
// to, so the browser's zone changes nothing
export function appointmentEvent(appointment: AgendaAppointment) {
  const tone = appointmentTone(appointment)
  return {
    id: appointment.id,
    title: clientLabel(appointment),
    start: `${appointment.day}T${appointment.start}`,
    end: `${appointment.day}T${appointment.end}`,
    ...TONE_COLORS[tone],
    className: `appointment-${tone}`,
    extendedProps: { appointmentId: appointment.id, service: appointment.name, status: TONE_LABELS[tone] },
  }
}

const MINUTES_IN_DAY = 24 * 60

function minutesOf(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function clock(minutes: number) {
  const hours = Math.floor(minutes / 60)
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`
}

// The hours the business is closed, as background events that shade the calendar: what each day's open windows leave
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
      start: `${day}T${clock(from)}`,
      end: to === MINUTES_IN_DAY ? `${addDays(day, 1)}T00:00:00` : `${day}T${clock(to)}`,
      display: 'background' as const,
    }))
  })
}

// What the range's closed appointments say about the people who didn't come
export function attendanceOf(appointments: Pick<AgendaAppointment, 'status'>[]) {
  const completed = appointments.filter((appointment) => appointment.status === 'COMPLETED').length
  const noShows = appointments.filter((appointment) => appointment.status === 'NO_SHOW').length
  const closed = completed + noShows
  return { completed, noShows, noShowPercent: closed === 0 ? null : Math.round((noShows / closed) * 100) }
}

// The business's today, YYYY-MM-DD, in its own time zone
export function todayIn(timezone: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date())
}

// What the page shows for an address: the view (the week, and the agenda on a phone), the day (today, in the browser's
// zone until the business's is known) and the days those take in. The route's loader and the page both ask it
export function resolveCalendar(search: AppointmentsSearch, isMobile: boolean) {
  const view = search.view ?? (isMobile ? 'list' : 'week')
  const date = search.date ?? todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)
  return { view, date, ...visibleRange(view, date) }
}

// Whether the appointment's start is behind, in the business's zone: when it may be closed as completed or no-show
export function hasStarted(appointment: Pick<AgendaAppointment, 'day' | 'start'>, timezone: string, now: Date) {
  const local = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const part = (type: string) => local.find((candidate) => candidate.type === type)?.value ?? ''
  const nowLocal = `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}:${part('second')}`
  return `${appointment.day}T${appointment.start}` <= nowLocal
}

const DEFAULT_SLOTS = { min: '08:00:00', max: '18:00:00' }

// The hours the day views draw: from the hour the earliest open window or appointment starts to the hour the latest
// ends, so a closed night isn't a screen of empty rows. With no hours known or none open, a working day
export function slotWindow(hours: OpeningHours | undefined, appointments: Pick<AgendaAppointment, 'start' | 'end'>[]) {
  const spans = [
    ...(hours?.days.flatMap((day) => day.windows) ?? []),
    ...appointments.map((appointment) => ({ start: appointment.start, end: appointment.end })),
  ]
  if (spans.length === 0) return { ...DEFAULT_SLOTS, scroll: DEFAULT_SLOTS.min }
  const first = Math.floor(Math.min(...spans.map((span) => minutesOf(span.start))) / 60)
  const last = Math.ceil(Math.max(...spans.map((span) => minutesOf(span.end))) / 60)
  const min = `${String(first).padStart(2, '0')}:00:00`
  return { min, max: last >= 24 ? '24:00:00' : `${String(last).padStart(2, '0')}:00:00`, scroll: min }
}
