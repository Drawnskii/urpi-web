import { currentLocale, t } from '@/shared/i18n'
import { formatMoney, timeLabel } from '@/shared/lib'

// Mirrors app/modules/booking/api/schemas.py. Money is a decimal string on the wire: never a float
export type OrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'READY'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED'
  // The backend also has DRAFT and EXPIRED: members are never sent those

export type AppointmentStatus = 'BOOKED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED'
export type AttendanceConfirmation = 'WAITING' | 'CONFIRMED' | 'NO_REPLY'

// Mirrors OrderPaymentStatus: recorded as money arrives (the drawer's payments)
export type OrderPaymentStatus = 'UNPAID' | 'DEPOSIT' | 'PAID'

// Mirrors OrderLineOut
export interface OrderLine {
  item_id: string | null
  name: string
  unit_price: string | null
  currency: string | null
  quantity: string // a decimal: 0.5 of "por kilo" is half a kilo
  unit: string | null // how the product is sold; null: by the piece
  notes: string | null
  options: string[] // the choices made (a size, a flavor); unit_price has theirs
  subtotal: string | null
}

// Mirrors OrderOut
export interface Order {
  id: string
  order_number: string
  client_id: string
  chat_id: string
  title: string
  status: OrderStatus
  fulfillment: 'PICKUP' | 'DELIVERY'
  due_at: string
  delivery_address: string | null
  notes: string | null
  lines: OrderLine[]
  subtotal: string | null // of the lines; null: a price is still to be confirmed
  delivery_fee: string
  discount: string
  total: string | null // what is owed; null with the subtotal
  currency: string | null
  payment_status: OrderPaymentStatus
  amount_paid: string
  placed_at: string | null
  created_at: string
}

// Mirrors ListedOrderOut: what the members' list holds, with who each order is from
export interface ListedOrder extends Order {
  client_name: string | null // none: no name, not even on WhatsApp, or the client is gone
  client_phone_number: string | null // none: the client is gone
}

// Mirrors OrderChargesIn: decimals
export interface OrderCharges {
  delivery_fee: string
  discount: string
}

// Mirrors OrderSort: what the list is ordered by
export type OrderSort = 'DUE' | 'CREATED' | 'TOTAL' | 'NUMBER'

// Mirrors AppointmentOut
export interface Appointment {
  id: string
  code: string
  client_id: string
  chat_id: string | null // none: a member booked it for a client who never wrote
  service_id: string | null
  name: string
  day: string // YYYY-MM-DD, in the business's time zone
  start: string // HH:MM:SS
  end: string
  status: AppointmentStatus
  confirmation: AttendanceConfirmation // whether the client said they're coming
  notes: string | null
}

// Mirrors AgendaAppointmentOut: what the calendar lists, with who each is with
export interface AgendaAppointment extends Appointment {
  client_name: string | null // none: no name, not even on WhatsApp, or the client is gone
  client_phone_number: string | null
}

// Mirrors OpeningHoursOut: when the business is open each day (overrides applied), in its own time zone
export interface OpeningHours {
  timezone: string // IANA: the days and the times are in it
  days: { day: string; windows: { start: string; end: string }[] }[] // no windows: closed
}

// Mirrors BookableServiceOut
export interface BookableService {
  id: string
  name: string
  duration_minutes: number
}

// Mirrors AvailabilityOut: a day's free start times
export interface Availability {
  day: string
  service_name: string | null
  duration_minutes: number
  times: string[] // HH:MM:SS, earliest first
  is_closed: boolean
}

// Mirrors BookAppointmentIn
export interface BookAppointmentInput {
  client_id: string
  service_id: string
  day: string
  start: string // HH:MM:SS
  notes?: string | null
}

// Mirrors RescheduleAppointmentIn
export interface RescheduleAppointmentInput {
  day: string
  start: string
}

export const APPOINTMENT_NOTES_MAX_LENGTH = 1000
export const APPOINTMENT_REASON_MAX_LENGTH = 500

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: t('Placed'),
  ACCEPTED: t('Accepted'),
  IN_PROGRESS: t('In progress'),
  READY: t('Ready'),
  COMPLETED: t('Completed##order'),
  CANCELLED: t('Cancelled'),
  REJECTED: t('Rejected'),
}

// Where a member can take an order from each status, as the backend allows it (_ORDER_TRANSITIONS): the first is
// the normal next step
export const ORDER_MOVES: Record<OrderStatus, readonly OrderStatus[]> = {
  PLACED: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['IN_PROGRESS', 'READY', 'CANCELLED'],
  IN_PROGRESS: ['READY', 'CANCELLED'],
  READY: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
}

// Rejecting or cancelling says why: it stays in the order's history
export const MOVES_NEEDING_A_REASON: readonly OrderStatus[] = ['REJECTED', 'CANCELLED']

export const ORDER_REASON_MAX_LENGTH = 500

// The button that takes an order to a status: a pickup is handed over, a delivery is delivered
export function orderMoveLabel(status: OrderStatus, fulfillment: Order['fulfillment']) {
  const labels: Record<OrderStatus, string> = {
    PLACED: t('Place'),
    ACCEPTED: t('Accept'),
    IN_PROGRESS: t('Start preparing'),
    READY: t('Mark ready'),
    COMPLETED: fulfillment === 'DELIVERY' ? t('Mark delivered') : t('Mark picked up'),
    CANCELLED: t('Cancel order'),
    REJECTED: t('Reject'),
  }
  return labels[status]
}

// A placed order waits for the business: it stands out. Done ones fade, the ones that fell through are red
export function orderStatusVariant(status: OrderStatus): 'default' | 'secondary' | 'outline' | 'destructive' {
  if (status === 'PLACED') return 'default'
  if (status === 'CANCELLED' || status === 'REJECTED') return 'destructive'
  return status === 'COMPLETED' ? 'outline' : 'secondary'
}

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  BOOKED: t('Booked'),
  COMPLETED: t('Completed'),
  NO_SHOW: t('No show'),
  CANCELLED: t('Cancelled##fem'),
}

export const ORDER_PAYMENT_LABELS: Record<OrderPaymentStatus, string> = {
  UNPAID: t('Not paid'),
  DEPOSIT: t('Deposit'),
  PAID: t('Paid'),
}

// "Not paid", "Deposit $5.00", "Paid"
export function orderPaymentLabel(order: Pick<Order, 'payment_status' | 'amount_paid' | 'currency'>) {
  const label = ORDER_PAYMENT_LABELS[order.payment_status]
  // Without a total there is no currency yet: the amount is in the business's usual one
  return order.payment_status === 'DEPOSIT' ? `${label} ${formatMoney(order.amount_paid, order.currency ?? 'USD')}` : label
}

// "2 × Pan", "0.5 × Queso (por kilo)", "1 × Torta (Grande, Chocolate)": one line, without what was asked for it
export function orderLineLabel(line: Pick<OrderLine, 'quantity' | 'name' | 'unit' | 'options'>) {
  const quantity = new Intl.NumberFormat(currentLocale(), { maximumFractionDigits: 3 }).format(Number(line.quantity))
  const details = [...line.options, ...(line.unit ? [line.unit] : [])]
  return `${quantity} × ${line.name}${details.length ? ` (${details.join(', ')})` : ''}`
}

// "2 × Pan, 1 × Torta: Feliz cumpleaños": what an order holds
export function orderItemsLabel(order: Pick<Order, 'lines'>) {
  return order.lines.map((line) => orderLineLabel(line) + (line.notes ? `: ${line.notes}` : '')).join(', ')
}

// "$12.50", or "To confirm" while a price is still to be
export function orderTotalLabel(order: Pick<Order, 'total' | 'currency'>) {
  return order.total !== null && order.currency !== null ? formatMoney(order.total, order.currency) : t('To confirm')
}

// "09:00–10:00" from the backend's "09:00:00" and "10:00:00"
export function appointmentTimeLabel(appointment: Pick<Appointment, 'start' | 'end'>) {
  return `${timeLabel(appointment.start)}–${timeLabel(appointment.end)}`
}
