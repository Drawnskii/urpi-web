import { t } from '@/shared/i18n'

// Times of day with no date: "HH:MM", or "HH:MM:SS" as the backend sends them

export interface TimeWindow {
  start: string
  end: string
}

// "09:00" from "09:00:00"
export function timeLabel(time: string) {
  return time.slice(0, 5)
}

// "09:00" from minutes after midnight
export function timeOfMinutes(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

// "09:00–13:00, 15:00–18:00", or Closed
export function windowsLabel(windows: TimeWindow[]) {
  if (windows.length === 0) return t('Closed')
  return windows.map((window) => `${timeLabel(window.start)}–${timeLabel(window.end)}`).join(', ')
}

// Why a day's windows can't be saved: each ends after it starts, and they don't overlap. None: they can
export function windowsError(windows: TimeWindow[]) {
  if (windows.some((window) => window.start >= window.end)) return t('A window must end after it starts')
  const sorted = [...windows].sort((a, b) => a.start.localeCompare(b.start))
  if (sorted.some((window, index) => index > 0 && window.start < sorted[index - 1].end)) return t('Windows overlap')
}

// The times of day a list offers: every step minutes, the end of the day, and the chosen one when it falls between two
// (a time the business already has, like 09:10, is kept)
export function timeOptions(chosen: string, step = 30) {
  const options = Array.from({ length: (24 * 60) / step }, (_, index) => timeOfMinutes(index * step))
  options.push('23:59')
  return options.includes(chosen) ? options : [...options, chosen].sort()
}
