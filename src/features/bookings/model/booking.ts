import { formatMoney } from '@/shared/lib'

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

// Mirrors OrderLineOut
export interface OrderLine {
  item_id: string | null
  name: string
  unit_price: string | null
  currency: string | null
  quantity: number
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
  total: string | null // null: a price is still to be confirmed
  currency: string | null
  placed_at: string | null
  created_at: string
}

// Mirrors ListedOrderOut: what the members' list holds, with who each order is from
export interface ListedOrder extends Order {
  client_name: string | null // none: no name, not even on WhatsApp, or the client is gone
  client_phone_number: string | null // none: the client is gone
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
  PLACED: 'Placed',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In progress',
  READY: 'Ready',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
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
    PLACED: 'Place',
    ACCEPTED: 'Accept',
    IN_PROGRESS: 'Start preparing',
    READY: 'Mark ready',
    COMPLETED: fulfillment === 'DELIVERY' ? 'Mark delivered' : 'Mark picked up',
    CANCELLED: 'Cancel order',
    REJECTED: 'Reject',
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
  BOOKED: 'Booked',
  COMPLETED: 'Completed',
  NO_SHOW: 'No show',
  CANCELLED: 'Cancelled',
}

// "2 × Pan, 1 × Torta": what an order holds
export function orderItemsLabel(order: Pick<Order, 'lines'>) {
  return order.lines.map((line) => `${line.quantity} × ${line.name}`).join(', ')
}

// "$12.50", or "To confirm" while a price is still to be
export function orderTotalLabel(order: Pick<Order, 'total' | 'currency'>) {
  return order.total !== null && order.currency !== null ? formatMoney(order.total, order.currency) : 'To confirm'
}

// "09:00" from the backend's "09:00:00"
export function timeLabel(time: string) {
  return time.slice(0, 5)
}

// "09:00–10:00" from the backend's "09:00:00" and "10:00:00"
export function appointmentTimeLabel(appointment: Pick<Appointment, 'start' | 'end'>) {
  return `${timeLabel(appointment.start)}–${timeLabel(appointment.end)}`
}
