import type { OpeningWindow } from './knowledge'

// Monday first, like the backend's day numbers: 1 = Monday ... 7 = Sunday
export const DAYS = [
  { day: 1, name: 'Monday' },
  { day: 2, name: 'Tuesday' },
  { day: 3, name: 'Wednesday' },
  { day: 4, name: 'Thursday' },
  { day: 5, name: 'Friday' },
  { day: 6, name: 'Saturday' },
  { day: 7, name: 'Sunday' },
] as const

// One window of a day as the form holds it: "HH:MM" both
export interface HoursWindow {
  start: string
  end: string
}

// Each day's windows, by start. No windows: closed that day
export type HoursDraft = Record<number, HoursWindow[]>

// "09:00" from the backend's "09:00:00"
export const clock = (time: string) => time.slice(0, 5)

export function hoursDraftOf(windows: OpeningWindow[]): HoursDraft {
  const draft: HoursDraft = Object.fromEntries(DAYS.map(({ day }) => [day, []]))
  for (const window of windows) draft[window.day].push({ start: clock(window.start), end: clock(window.end) })
  for (const day of DAYS) draft[day.day].sort((a, b) => a.start.localeCompare(b.start))
  return draft
}

export function hoursInput(draft: HoursDraft): OpeningWindow[] {
  return DAYS.flatMap(({ day }) => draft[day].map((window) => ({ day, ...window })))
}

// Why the week can't be saved, by day: a window ends after it starts, and windows of a day don't overlap. A window past
// midnight is two (until 23:59, and from 00:00 the day after)
export function checkHours(draft: HoursDraft): Record<number, string> {
  const errors: Record<number, string> = {}
  for (const { day } of DAYS) {
    const windows = [...draft[day]].sort((a, b) => a.start.localeCompare(b.start))
    if (windows.some((window) => window.start >= window.end)) errors[day] = 'A window must end after it starts'
    else if (windows.some((window, index) => index > 0 && window.start < windows[index - 1].end)) {
      errors[day] = 'Windows overlap'
    }
  }
  return errors
}

// "09:00–13:00, 15:00–18:00", or Closed
export function windowsLabel(windows: HoursWindow[]) {
  return windows.length === 0 ? 'Closed' : windows.map((window) => `${window.start}–${window.end}`).join(', ')
}

// The times offered: every half hour, and the end of the day. A time the business already has, like 09:15, is kept
export function timeOptions(current: string) {
  const options = Array.from({ length: 48 }, (_, index) => {
    const hours = String(Math.floor(index / 2)).padStart(2, '0')
    return `${hours}:${index % 2 ? '30' : '00'}`
  })
  options.push('23:59')
  return options.includes(current) ? options : [...options, current].sort()
}
