import { perLocale } from '@/shared/i18n/language'

import { capitalize } from './format-date'

// Days as the backend sends them, YYYY-MM-DD, with no clock: plain arithmetic in UTC that no time zone or daylight
// saving change can bend

// The stretches of days a calendar shows: one, a week (the agenda is a week as a list) or a month
export type CalendarView = 'day' | 'week' | 'month' | 'list'

const DAY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000

// A day as a number of days
function toDays(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return Date.UTC(year, month - 1, date) / DAY_MS
}

function fromDays(days: number) {
  return new Date(days * DAY_MS).toISOString().slice(0, 10)
}

function utc(day: string) {
  return new Date(toDays(day) * DAY_MS)
}

export function isRealDay(value: string) {
  return DAY.test(value) && fromDays(toDays(value)) === value
}

export function addDays(day: string, days: number) {
  return fromDays(toDays(day) + days)
}

// 1 Monday to 7 Sunday, as the backend counts weekdays
export function isoWeekday(day: string) {
  return ((utc(day).getUTCDay() + 6) % 7) + 1
}

// Monday of the week the day is in
function startOfWeek(day: string) {
  return addDays(day, 1 - isoWeekday(day))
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

const monthFormat = perLocale(
  (locale) => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
)
const dayFormat = perLocale((locale) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }))
const dayWithYearFormat = perLocale(
  (locale) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
)
const fullDayFormat = perLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
)

// "December 2026", "7 – 13 Dec 2026", "Monday, 7 December 2026": what a calendar says it is showing
export function rangeLabel(view: CalendarView, day: string) {
  if (view === 'month') return capitalize(monthFormat().format(utc(day)))
  if (view === 'day') return capitalize(fullDayFormat().format(utc(day)))
  const { from, to } = visibleRange(view, day)
  return `${dayFormat().format(utc(from))} – ${dayWithYearFormat().format(utc(to))}`
}

// The business's today, YYYY-MM-DD, in its own time zone
export function todayIn(timezone: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date())
}
