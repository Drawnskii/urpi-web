// Mirrors app/modules/tenant/api/schemas.py: the dates whose opening hours differ from the week's. Days are
// "YYYY-MM-DD" and times the business's local "HH:MM:SS"

import { timeLabel } from '@/shared/lib'

export interface DayWindow {
  start: string
  end: string
}

// Mirrors ScheduleOverrideDayOut
export interface ScheduleOverrideDay {
  day: string
  windows: DayWindow[] // none: closed all day
  reason: string | null
}

// Mirrors ScheduleOverridesIn
export interface ScheduleOverridesInput {
  from_day: string
  to_day: string // included
  windows: DayWindow[] // none: closed
  reason: string | null
}

export const OVERRIDE_REASON_MAX_LENGTH = 1000

// What a day's windows become when a span of it is picked: blocked out of them if it falls on open time, or added to
// them if the business was closed then. Times are "HH:MM"
export function windowsAfterPick(windows: DayWindow[], start: string, end: string): DayWindow[] {
  const open = windows.map((window) => ({ start: timeLabel(window.start), end: timeLabel(window.end) }))
  const overlaps = open.some((window) => window.start < end && start < window.end)
  if (!overlaps) {
    // Touching windows become one
    return [...open, { start, end }]
      .sort((a, b) => a.start.localeCompare(b.start))
      .reduce<DayWindow[]>((merged, window) => {
        const last = merged.at(-1)
        if (last && last.end === window.start) last.end = window.end
        else merged.push({ ...window })
        return merged
      }, [])
  }
  return open.flatMap((window) => [
    ...(window.start < start ? [{ start: window.start, end: window.end < start ? window.end : start }] : []),
    ...(window.end > end ? [{ start: window.start > end ? window.start : end, end: window.end }] : []),
  ])
}
