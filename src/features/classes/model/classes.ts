import { t, tn } from '@/shared/i18n'
import { formatShortDate, timeLabel } from '@/shared/lib'

// Mirrors app/modules/classes/api/schemas.py. Money is a decimal string on the wire: never a float. Times are the
// business's local "HH:MM:SS"; days "YYYY-MM-DD"

export type PlanKind = 'FIXED_SLOTS' | 'FLEXIBLE'
export type PlanPeriod = 'WEEK' | 'MONTH' | 'DAYS'
export type EnrollmentStatus = 'RESERVED' | 'CONFIRMED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'REFUNDED'
export type EnrollmentSource = 'AGENT' | 'MEMBER'
export type WaitlistStatus = 'WAITING' | 'OFFERED' | 'FULFILLED' | 'EXPIRED' | 'CANCELLED'
export type DayChangeKind = 'CANCELLED' | 'MOVED'
export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT'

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
  on_date: string | null // a one-off class (a workshop): the only day it meets
}

// Mirrors DayChangeOut: a class on a date that doesn't go as the timetable says
export interface DayChange {
  kind: DayChangeKind
  start: string | null // MOVED: the new time; none: the slot's own
  end: string | null
  room: string | null
  reason: string | null
}

// Mirrors SlotDayOut: the seats held on one day a slot meets
export interface SlotDay {
  day: string
  taken: number
  pending: number // of them, not confirmed yet: reserved and waiting for payment, or offered from the waitlist
  change: DayChange | null // cancelled or moved that day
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
  min_enrollments: number | null // fewer than this by the start: the course may be cancelled
  enrolled: number // active enrollments from today on
  collected: string // what they have paid so far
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
  change: DayChange | null // cancelled or moved that day
  taken: number
  tracks_attendance: boolean // the roster is a check list
  attendance: { enrollment_id: string; status: AttendanceStatus }[] // an enrollment not marked isn't here
  enrollments: Enrollment[]
  waiting: WaitlistEntry[] // in the order they asked
}

// Mirrors ClassesSettingsIO
export interface ClassesSettings {
  track_attendance: boolean
  remind_clients: boolean
  cancel_notice_hours: number // before a class: the client may no longer drop it; 0: any time
}

// What PUT /classes/slots/{id}/days/{day} takes: no kind puts the class back as the timetable says
export interface ClassDayInput {
  kind: DayChangeKind | null
  start: string | null
  end: string | null
  room: string | null
  reason: string | null
  notify: boolean // tell the clients who have a seat that day
}

// Mirrors ClassDayOut
export interface ClassDayResult {
  change: DayChange | null
  clients: number // with a seat that day
  told: number // of them, how many the business's template was queued for
}

// Mirrors CourseCancelledOut
export interface CourseCancelled {
  plan_name: string
  period_start: string
  period_end: string
  cancelled: number
  told: number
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
  weekday: number | null // none for a one-off: its date sets it
  on_date: string | null // a one-off class: the only day it meets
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
  min_enrollments: number | null
}

// The change that adds a class type to what a plan includes. None for a plan of every class: naming this one would leave
// the others out
export function planWithClassType(plan: Plan, classTypeId: string) {
  if (plan.class_type_ids.length === 0) return undefined
  const { id, total: _total, enrolled: _enrolled, collected: _collected, ...sold } = plan
  return { ...sold, planId: id, class_type_ids: [...plan.class_type_ids, classTypeId] }
}

// What POST /classes/waitlist takes: a member puts a client in line for a full class
export interface JoinWaitlistInput {
  client_id: string
  slot_id: string
  plan_id: string | null // the plan they'd enroll in; none: that one day
  day: string | null
  seats: number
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
  { value: 1, label: t('Monday') },
  { value: 2, label: t('Tuesday') },
  { value: 3, label: t('Wednesday') },
  { value: 4, label: t('Thursday') },
  { value: 5, label: t('Friday') },
  { value: 6, label: t('Saturday') },
  { value: 7, label: t('Sunday') },
]

export const PLAN_KIND_LABELS: Record<PlanKind, string> = {
  FIXED_SLOTS: t('Fixed classes: the client picks weekly slots and holds a seat in each'),
  FLEXIBLE: t('Flexible: the client books classes one by one'),
}

export const PLAN_PERIOD_LABELS: Record<PlanPeriod, string> = { WEEK: t('Week'), MONTH: t('Month'), DAYS: t('Days') }

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  RESERVED: t('Reserved'),
  CONFIRMED: t('Confirmed'),
  CANCELLED: t('Cancelled##fem'),
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: t('Unpaid'),
  PARTIAL: t('Partly paid'),
  PAID: t('Paid'),
  REFUNDED: t('Refunded'),
}

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: t('Came'),
  LATE: t('Late'),
  ABSENT: t('Missed'),
}

export const WAITLIST_STATUS_LABELS: Record<WaitlistStatus, string> = {
  WAITING: t('Waiting'),
  OFFERED: t('Seat offered'),
  FULFILLED: t('Enrolled'),
  EXPIRED: t('Offer lapsed'),
  CANCELLED: t('Left the line'),
}

// "19 Nov" for a day the backend sends as YYYY-MM-DD, in the viewer's language
export function dayLabel(day: string) {
  return formatShortDate(`${day}T00:00:00`)
}

export function slotTimeLabel(slot: Pick<Slot, 'start' | 'end'>) {
  return `${timeLabel(slot.start)}–${timeLabel(slot.end)}`
}

// What the toast says of the clients after a class changes: told by the business's template, or the ones the member tells
// in their chat
export function toldLabel({ clients, told }: Pick<ClassDayResult, 'clients' | 'told'>) {
  if (clients === 0) return t('Nobody has a seat that day.')
  if (told === clients) return clients === 1 ? t('The client was told.') : t('All {clients} clients were told.', { clients })
  return t('{told} of {clients} clients were told: tell the others in their chat.', { told, clients })
}

// The time a class has on a day: the move's, or the slot's own
export function dayTimeLabel(slot: Pick<Slot, 'start' | 'end'>, change: DayChange | null) {
  return change?.start && change.end ? slotTimeLabel({ start: change.start, end: change.end }) : slotTimeLabel(slot)
}

export function weekdayLabel(weekday: number) {
  return WEEKDAYS.find((day) => day.value === weekday)?.label ?? ''
}

// Who an enrollment or a place in line is for
export function clientLabel(who: { client_name: string | null; client_phone_number: string | null }) {
  return who.client_name ?? who.client_phone_number ?? t('Unknown client')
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

// "12 confirmed · 2 pending · 6 free": a class's seats on a day, in words. Pending: reserved and not paid, or offered
export function seatsBreakdown(taken: number, pending: number, capacity: number) {
  const free = Math.max(capacity - taken, 0)
  return [
    tn(taken - pending, '{count} confirmed##one', '{count} confirmed'),
    pending > 0 && tn(pending, '{count} pending##one', '{count} pending'),
    tn(free, '{count} free##one', '{count} free'),
  ]
    .filter(Boolean)
    .join(' · ')
}

// "3 of 6 needed": how a plan stands against its least enrollments; none when it has none
export function enrollmentsLabel(plan: Pick<Plan, 'enrolled' | 'min_enrollments'>) {
  if (plan.min_enrollments === null) return null
  return t('{enrolled} of {needed} needed', { enrolled: plan.enrolled, needed: plan.min_enrollments })
}

const hours = (amount: string) => tn(Number(amount), '{count} hour', '{count} hours')

// What the plan lets the client do, in words
export function planRules(plan: Plan) {
  const parts: string[] = []
  if (plan.kind === 'FIXED_SLOTS') {
    const slots = plan.slots_per_week ?? 0
    parts.push(tn(slots, 'Up to {count} weekly class, each held for the whole period', 'Up to {count} weekly classes, each held for the whole period'))
  } else {
    if (plan.slots_per_week) parts.push(tn(plan.slots_per_week, '{count} class a week', '{count} classes a week'))
    if (plan.classes_per_period) parts.push(tn(plan.classes_per_period, '{count} class in all', '{count} classes in all'))
    if (plan.hours_per_period) parts.push(t('{time} in all', { time: hours(plan.hours_per_period) }))
  }
  if (plan.max_hours_per_day) parts.push(t('at most {time} a day', { time: hours(plan.max_hours_per_day) }))
  return parts.join(', ')
}

export function periodLabel(plan: Pick<Plan, 'period' | 'period_days'>) {
  if (plan.period === 'DAYS') return tn(plan.period_days ?? 0, '{count} day', '{count} days')
  return plan.period === 'WEEK' ? t('a week') : t('a month')
}

// What the client still owes
export function amountDue(enrollment: Pick<Enrollment, 'total' | 'amount_paid' | 'payment_status'>) {
  if (enrollment.payment_status === 'REFUNDED') return Number(enrollment.total)
  return Math.max(Number(enrollment.total) - Number(enrollment.amount_paid), 0)
}
