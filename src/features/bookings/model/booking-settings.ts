import { t, tn } from '@/shared/i18n'
import { isAmount, normalizeAmount } from '@/shared/lib'

// Mirrors BookingSettingsOut / BookingSettingsIn (GET and PUT /bookings/settings): the whole settings, always
export interface BookingSettings {
  several_appointments_per_day: boolean // a client may hold more than one appointment on the same day
  auto_accept_orders: boolean // a placed order is accepted at once, with no member's step
  confirmation_deadline_minutes: number // before the start: an appointment still unconfirmed is marked as not answered
  slot_step_minutes: number // free start times fall on this grid: 9:00, 9:30, ... whatever the service's length
  buffer_minutes: number // kept free after each appointment
  max_advance_days: number | null // how far ahead a client may book; null: no limit
  client_cancel_notice_minutes: number // before the start: the client may no longer cancel or move it; 0: any time
  order_lead_minutes: number // the least notice an order needs before it is due; 0: none
  delivery_fee: string // added to an order to be delivered, a decimal; "0": free
}

// The backend's defaults, until its answer comes
export const DEFAULT_BOOKING_SETTINGS: BookingSettings = {
  several_appointments_per_day: false,
  auto_accept_orders: false,
  confirmation_deadline_minutes: 60,
  slot_step_minutes: 30,
  buffer_minutes: 0,
  max_advance_days: null,
  client_cancel_notice_minutes: 0,
  order_lead_minutes: 0,
  delivery_fee: '0',
}

export type ChoiceSetting = {
  [Key in keyof BookingSettings]: BookingSettings[Key] extends boolean | string ? never : Key
}[keyof BookingSettings]

const HOUR = 60
const DAY = 24 * HOUR

// "30 minutes", "1 hour", "1 day", "1 hour 30 minutes"
function minutesInWords(minutes: number) {
  const days = (count: number) => tn(count, '{count} day', '{count} days')
  if (minutes % DAY === 0) return days(minutes / DAY)
  const hours = Math.floor(minutes / HOUR)
  const rest = minutes % HOUR
  return [hours > 0 && tn(hours, '{count} hour', '{count} hours'), rest > 0 && tn(rest, '{count} minute', '{count} minutes')]
    .filter(Boolean)
    .join(' ')
}

// How each choice setting is offered: the usual values and how one reads, and for a setting that may have no limit,
// how that reads. The backend's own ranges are wider: a value outside the usual ones (set another way) is offered
// in its place
const CHOICES: Record<ChoiceSetting, { usual: number[]; label: (value: number) => string; noLimit?: string }> = {
  slot_step_minutes: { usual: [10, 15, 20, 30, 60], label: minutesInWords },
  buffer_minutes: { usual: [0, 5, 10, 15, 30, 45, 60], label: (value) => (value ? minutesInWords(value) : t('None')) },
  max_advance_days: {
    usual: [7, 14, 30, 60, 90, 180, 365],
    label: (value) => tn(value, '{count} day ahead', '{count} days ahead'),
    noLimit: t('No limit'),
  },
  client_cancel_notice_minutes: {
    usual: [0, 2 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 3 * DAY, 7 * DAY],
    label: (value) => (value ? t('{time} before', { time: minutesInWords(value) }) : t('Any time')),
  },
  confirmation_deadline_minutes: {
    usual: [0, 30, HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY],
    label: (value) => (value ? t('{time} before', { time: minutesInWords(value) }) : t('At the start')),
  },
  order_lead_minutes: {
    usual: [0, HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 3 * DAY, 7 * DAY],
    label: (value) => (value ? minutesInWords(value) : t('None')),
  },
}

// Why a delivery fee typed by hand can't be saved, if it can't
export function checkDeliveryFee(text: string) {
  const fee = normalizeAmount(text)
  return isAmount(fee) && Number(fee) <= 10_000 ? undefined : t('An amount like 2.50, or 0')
}

// A select's value is text: the number, or "none" for no limit
export const choiceText = (value: number | null) => (value === null ? 'none' : String(value))
export const choiceValue = (text: string) => (text === 'none' ? null : Number(text))

// What a select offers for a setting, in order, with the current value among them
export function settingChoices(setting: ChoiceSetting, current: number | null) {
  const { usual, label, noLimit } = CHOICES[setting]
  const numbers = current === null || usual.includes(current) ? usual : [...usual, current].sort((a, b) => a - b)
  const choices = numbers.map((value) => ({ value: choiceText(value), label: label(value) }))
  return noLimit ? [...choices, { value: choiceText(null), label: noLimit }] : choices
}
