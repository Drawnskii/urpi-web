import { formatShortDate } from '@/shared/lib'

// Mirrors app/modules/classes/api/schemas.py. Money is a decimal string on the wire: never a float. Times are the
// business's local "HH:MM:SS"; days "YYYY-MM-DD"

export type PlanKind = 'FIXED_SLOTS' | 'FLEXIBLE'
export type PlanPeriod = 'WEEK' | 'MONTH' | 'DAYS'
export type EnrollmentStatus = 'RESERVED' | 'CONFIRMED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'REFUNDED'
export type EnrollmentSource = 'AGENT' | 'MEMBER'
export type WaitlistStatus = 'WAITING' | 'OFFERED' | 'FULFILLED' | 'EXPIRED' | 'CANCELLED'

// Mirrors ClassTypeOut
export interface ClassType {
  id: string
  name: string
  description: string | null
  is_active: boolean // off: no new slots; the old ones stay
}

// Mirrors SlotOut
export interface Slot {
  id: string
  class_type_id: string
  weekday: number // ISO: 1 Monday to 7 Sunday
  start: string
  end: string
  capacity: number
  level: string | null
  requires: string | null // what a client needs first, in words
  teacher: string | null
  room: string | null
  is_active: boolean // off: taken off the timetable
}

// Mirrors SlotDayOut: the seats held on one day a slot meets
export interface SlotDay {
  day: string
  taken: number
}

// Mirrors TimetableSlotOut
export interface TimetableSlot extends Slot {
  days: SlotDay[] // the days it meets in the range asked for, closed days left out
  waiting: number // clients in line for it
}

// Mirrors TimetableOut
export interface Timetable {
  timezone: string // IANA: the days and the times are in it
  class_types: ClassType[]
  slots: TimetableSlot[]
}

// Mirrors PlanOut
export interface Plan {
  id: string
  name: string
  description: string | null
  kind: PlanKind
  period: PlanPeriod
  period_days: number | null // DAYS only
  price: string
  currency: string
  materials_fee: string | null
  deposit: string | null
  total: string // the price and the materials: what a period costs
  slots_per_week: number | null
  classes_per_period: number | null // a pack of classes, like 8 a month
  hours_per_period: string | null
  max_hours_per_day: string | null
  class_type_ids: string[] // empty: any class type
  is_active: boolean // off: not sold; the enrollments on it go on
}

// Mirrors HoldOut: seats held in a slot on every day of its weekday from one day to the other
export interface Hold {
  slot_id: string
  first_day: string
  last_day: string
  weekday: number
  start: string
  end: string
  level: string | null
  class_type_id: string
}

// Mirrors EnrollmentOut
export interface Enrollment {
  id: string
  code: string
  client_id: string
  client_name: string | null // none: no name, not even on WhatsApp, or the client is gone
  client_phone_number: string | null
  chat_id: string | null // none: a member enrolled a client who never wrote
  plan_id: string | null // none once the plan was removed
  plan_name: string // as it was sold
  kind: PlanKind
  currency: string
  total: string
  deposit: string | null
  period_start: string
  period_end: string
  seats: number
  attendees: string[]
  notes: string | null
  status: EnrollmentStatus
  payment_status: PaymentStatus
  amount_paid: string
  source: EnrollmentSource
  holds: Hold[]
  hours_used: string
  hours_left: string | null // none: the plan doesn't count hours
  classes_left: number | null // none: the plan doesn't count classes in all
  created_at: string
}

// Mirrors WaitlistEntryOut
export interface WaitlistEntry {
  id: string
  code: string
  client_id: string
  client_name: string | null
  client_phone_number: string | null
  chat_id: string | null
  slot_id: string
  plan_id: string | null
  period_start: string
  period_end: string
  seats: number
  status: WaitlistStatus
  offered_until: string | null // an offer holds its seat until then
  created_at: string
}

// Mirrors RosterOut
export interface Roster {
  slot: Slot
  day: string
  is_closed: boolean // the business is closed that day: no class
  taken: number
  enrollments: Enrollment[]
  waiting: WaitlistEntry[] // in the order they asked
}

// What PUT /classes/class-types/{id} takes
export interface ClassTypeChange {
  name: string
  description: string | null
  is_active: boolean
}

// What POST /classes/slots and PUT /classes/slots/{id} take (the PUT also says is_active)
export interface SlotInput {
  class_type_id: string
  weekday: number
  start: string
  end: string
  capacity: number
  level: string | null
  requires: string | null
  teacher: string | null
  room: string | null
}

// What POST /classes/plans and PUT /classes/plans/{id} take (the PUT also says is_active)
export interface PlanInput {
  name: string
  description: string | null
  kind: PlanKind
  period: PlanPeriod
  period_days: number | null
  price: string
  currency: string
  materials_fee: string | null
  deposit: string | null
  slots_per_week: number | null
  classes_per_period: number | null
  hours_per_period: string | null
  max_hours_per_day: string | null
  class_type_ids: string[]
}

// What POST /classes/enrollments takes: a member enrolls a client
export interface EnrollInput {
  client_id: string
  plan_id: string
  slot_ids: string[] // a fixed plan's weekly slots
  period_day: string | null // any day of the period they want; none: today's
  seats: number
  attendees: string[]
  notes: string | null
}

export const CLASS_NAME_MAX_LENGTH = 100
export const CLASS_TEXT_MAX_LENGTH = 500
export const CLASS_SHORT_TEXT_MAX_LENGTH = 100
export const MAX_SEATS_PER_ENROLLMENT = 10

export const WEEKDAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
]

export const PLAN_KIND_LABELS: Record<PlanKind, string> = {
  FIXED_SLOTS: 'Fixed classes: the client picks weekly slots and holds a seat in each',
  FLEXIBLE: 'Flexible: the client books classes one by one',
}

export const PLAN_PERIOD_LABELS: Record<PlanPeriod, string> = { WEEK: 'Week', MONTH: 'Month', DAYS: 'Days' }

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  RESERVED: 'Reserved',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Unpaid',
  PARTIAL: 'Partly paid',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
}

export const WAITLIST_STATUS_LABELS: Record<WaitlistStatus, string> = {
  WAITING: 'Waiting',
  OFFERED: 'Seat offered',
  FULFILLED: 'Enrolled',
  EXPIRED: 'Offer lapsed',
  CANCELLED: 'Left the line',
}

// "19 Nov" for a day the backend sends as YYYY-MM-DD, in the viewer's language
export function dayLabel(day: string) {
  return formatShortDate(`${day}T00:00:00`)
}

// "19:00" from the backend's "19:00:00"
export function timeLabel(time: string) {
  return time.slice(0, 5)
}

export function slotTimeLabel(slot: Pick<Slot, 'start' | 'end'>) {
  return `${timeLabel(slot.start)}–${timeLabel(slot.end)}`
}

export function weekdayLabel(weekday: number) {
  return WEEKDAYS.find((day) => day.value === weekday)?.label ?? ''
}

// Who an enrollment or a place in line is for
export function clientLabel(who: { client_name: string | null; client_phone_number: string | null }) {
  return who.client_name ?? who.client_phone_number ?? 'Unknown client'
}

// How full a class is: what colors its seats, with the words too (a color alone says nothing to everyone)
export type SeatsTone = 'open' | 'filling' | 'full'

export function seatsTone(taken: number, capacity: number): SeatsTone {
  if (taken >= capacity) return 'full'
  return taken / capacity >= 0.75 ? 'filling' : 'open'
}

// "14 / 20"
export function seatsLabel(taken: number, capacity: number) {
  return `${taken} / ${capacity}`
}

// What the plan lets the client do, in words
export function planRules(plan: Plan) {
  const parts: string[] = []
  if (plan.kind === 'FIXED_SLOTS') {
    const classes = plan.slots_per_week === 1 ? 'class' : 'classes'
    parts.push(`Up to ${plan.slots_per_week} weekly ${classes}, each held for the whole period`)
  } else {
    if (plan.slots_per_week) parts.push(`${plan.slots_per_week} classes a week`)
    if (plan.classes_per_period) parts.push(`${plan.classes_per_period} classes in all`)
    if (plan.hours_per_period) parts.push(`${Number(plan.hours_per_period)} hours in all`)
  }
  if (plan.max_hours_per_day) parts.push(`at most ${Number(plan.max_hours_per_day)} hours a day`)
  return parts.join(', ')
}

export function periodLabel(plan: Pick<Plan, 'period' | 'period_days'>) {
  if (plan.period === 'DAYS') return `${plan.period_days} days`
  return plan.period === 'WEEK' ? 'a week' : 'a month'
}

// What the client still owes
export function amountDue(enrollment: Pick<Enrollment, 'total' | 'amount_paid' | 'payment_status'>) {
  if (enrollment.payment_status === 'REFUNDED') return Number(enrollment.total)
  return Math.max(Number(enrollment.total) - Number(enrollment.amount_paid), 0)
}
