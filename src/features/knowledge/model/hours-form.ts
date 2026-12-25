import { t } from '@/shared/i18n'
import { timeLabel, windowsError, type TimeWindow } from '@/shared/lib'

import type { OpeningWindow } from './knowledge'

// Monday first, like the backend's day numbers: 1 = Monday ... 7 = Sunday
export const DAYS = [
  { day: 1, name: t('Monday') },
  { day: 2, name: t('Tuesday') },
  { day: 3, name: t('Wednesday') },
  { day: 4, name: t('Thursday') },
  { day: 5, name: t('Friday') },
  { day: 6, name: t('Saturday') },
  { day: 7, name: t('Sunday') },
] as const

// Each day's windows, "HH:MM", by start. No windows: closed that day
export type HoursDraft = Record<number, TimeWindow[]>

export function hoursDraftOf(windows: OpeningWindow[]): HoursDraft {
  const draft: HoursDraft = Object.fromEntries(DAYS.map(({ day }) => [day, []]))
  for (const window of windows) draft[window.day].push({ start: timeLabel(window.start), end: timeLabel(window.end) })
  for (const day of DAYS) draft[day.day].sort((a, b) => a.start.localeCompare(b.start))
  return draft
}

export function hoursInput(draft: HoursDraft): OpeningWindow[] {
  return DAYS.flatMap(({ day }) => draft[day].map((window) => ({ day, ...window })))
}

// Why the week can't be saved, by day. A window past midnight is two (until 23:59, and from 00:00 the day after)
export function checkHours(draft: HoursDraft): Record<number, string> {
  const errors: Record<number, string> = {}
  for (const { day } of DAYS) {
    const error = windowsError(draft[day])
    if (error) errors[day] = error
  }
  return errors
}
