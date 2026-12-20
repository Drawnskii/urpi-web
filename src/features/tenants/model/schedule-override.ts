// Mirrors app/modules/tenant/api/schemas.py: the dates whose opening hours differ from the week's. Days are
// "YYYY-MM-DD" and times the business's local "HH:MM:SS"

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

const hhmm = (time: string) => time.slice(0, 5)

// "09:00–13:00, 15:00–18:00", or "Closed"
export function overrideHoursLabel(windows: DayWindow[]) {
  return windows.length === 0 ? 'Closed' : windows.map((window) => `${hhmm(window.start)}–${hhmm(window.end)}`).join(', ')
}

// What a day's windows become when a span of it is picked: blocked out of them if it falls on open time, or added to
// them if the business was closed then. Times are "HH:MM"
export function windowsAfterPick(windows: DayWindow[], start: string, end: string): DayWindow[] {
  const open = windows.map((window) => ({ start: hhmm(window.start), end: hhmm(window.end) }))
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

// What is wrong with a day's windows, in words; none when the backend would take them
export function windowsError(windows: DayWindow[]) {
  if (windows.some((window) => !window.start || !window.end || window.start >= window.end)) {
    return 'Each opening ends after it starts'
  }
  const sorted = [...windows].sort((a, b) => a.start.localeCompare(b.start))
  if (sorted.some((window, index) => index > 0 && window.start < sorted[index - 1].end)) return 'The openings overlap'
}
