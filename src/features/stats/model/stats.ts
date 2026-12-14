import { formatMoney } from '@/shared/lib'

// Mirrors app/stats.py (GET /stats/summary). Money is a decimal string on the wire: never a float

export interface Money {
  currency: string
  amount: string
}

// A card's numbers for the days asked and for as many days right before them
export interface Compared<T> {
  current: T
  previous: T
}

export interface ChatNumbers {
  conversations: number
  answered_by_agent: number | null // a share, 0 to 1
  median_first_reply_seconds: number | null
  agent_messages: number
}

export interface LeadNumbers {
  new: number
  won: number
  lost: number
  win_rate: number | null
  won_value: Money[] // the biggest amount first
}

export interface OrderNumbers {
  placed: number
  by_status: Record<string, number>
  revenue: Money[]
}

export interface AppointmentNumbers {
  scheduled: number
  completed: number
  no_show: number
  no_show_rate: number | null
  cancelled: number
}

export interface ClassNumbers {
  enrollments: number
  revenue: Money[]
}

export interface DayCount {
  day: string // "2026-10-09", the business's day
  count: number
}

export interface RevenueSeries {
  currency: string
  days: { day: string; amount: string }[]
}

// null for a module the business has off
export interface StatsSummary {
  first_day: string
  last_day: string
  previous_first_day: string
  previous_last_day: string
  timezone: string
  chats: Compared<ChatNumbers>
  new_clients: Compared<number>
  leads: Compared<LeadNumbers>
  orders: Compared<OrderNumbers> | null
  appointments: Compared<AppointmentNumbers> | null
  classes: Compared<ClassNumbers> | null
  conversations_per_day: DayCount[]
  revenue_per_day: RevenueSeries[]
}

export interface DayRange {
  from: string
  to: string
}

export const PERIODS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: 'month', label: 'This month' },
] as const

export type Period = (typeof PERIODS)[number]['value']

const DAY_MS = 86_400_000

// The viewer's calendar day, "2026-10-09". The API counts these days in the business's own zone, which is the
// browser's it was created in
export function today(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(day: string, days: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

// The days a period covers, up to today. "This month" is the month so far; the API compares it with as many days
// right before it, like every period
export function periodRange(period: Period, now = new Date()): DayRange {
  const to = today(now)
  switch (period) {
    case 'today':
      return { from: to, to }
    case '7d':
      return { from: addDays(to, -6), to }
    case '30d':
      return { from: addDays(to, -29), to }
    case 'month':
      return { from: `${to.slice(0, 8)}01`, to }
  }
}

// How much a number moved, as a fraction of what it was: null with nothing before it to compare to
export function changeOf(current: number, previous: number) {
  return previous === 0 ? null : (current - previous) / previous
}

export function formatChange(change: number | null) {
  if (change === null) return null
  const percent = Math.round(change * 100)
  return `${percent > 0 ? '+' : ''}${percent}%`
}

export function formatPercent(share: number | null) {
  return share === null ? '—' : `${Math.round(share * 100)}%`
}

// "45 s", "12 min", "3 h 20 min", "2 d": the two biggest units are enough to compare
export function formatDuration(seconds: number | null) {
  if (seconds === null) return '—'
  if (seconds < 60) return `${Math.round(seconds)} s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`
  return `${Math.round(hours / 24)} d`
}

// The biggest amount first: that is the currency a business mostly works in; the rest follow as "+ …"
export function formatMoneyList(money: Money[]) {
  if (money.length === 0) return formatMoney('0', 'USD')
  return money.map(({ amount, currency }) => formatMoney(amount, currency)).join(' + ')
}

export function formatCount(count: number) {
  return new Intl.NumberFormat().format(count)
}

// Whether anything happened in the days or the days before: with nothing, the page tells what to do first instead
// of a wall of zeros
export function hasActivity(summary: StatsSummary) {
  const { chats, new_clients, leads, orders, appointments, classes } = summary
  return [
    chats.current.conversations + chats.previous.conversations,
    new_clients.current + new_clients.previous,
    leads.current.new + leads.previous.new + leads.current.won + leads.previous.won,
    (orders?.current.placed ?? 0) + (orders?.previous.placed ?? 0),
    (appointments?.current.scheduled ?? 0) + (appointments?.previous.scheduled ?? 0),
    (classes?.current.enrollments ?? 0) + (classes?.previous.enrollments ?? 0),
  ].some((count) => count > 0)
}
