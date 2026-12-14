import { formatMoney } from '@/shared/lib'

// Mirrors app/modules/payments/api/schemas.py. Money is a decimal string on the wire: never a float

export type PaymentMethodKind = 'BANK_ACCOUNT' | 'DEUNA' | 'CASH' | 'OTHER'
export type PaymentSubjectKind = 'ORDER' | 'ENROLLMENT' | 'APPOINTMENT'
export type PaymentStatus = 'PENDING' | 'RECEIVED' | 'CONFIRMED' | 'REJECTED' | 'EXPIRED' | 'CANCELLED'
export type ReceiptCheck = 'MATCHES' | 'PARTIAL' | 'MISMATCH' | 'UNREADABLE'
export type PaymentFlag = 'DUPLICATE_FILE' | 'DUPLICATE_REFERENCE' | 'ACCOUNT_DIFFERS'

// Mirrors PaymentMethodOut
export interface PaymentMethod {
  id: string
  kind: PaymentMethodKind
  label: string
  bank: string | null
  account_type: string | null
  account_number: string | null
  holder_name: string | null
  holder_id: string | null
  link: string | null
  notes: string | null
  is_active: boolean
  description: string // what a client reads to pay with it
}

// PaymentMethodIn and ChangePaymentMethodIn: an emptied field is null
export interface PaymentMethodInput {
  kind: PaymentMethodKind
  label: string
  bank: string | null
  account_type: string | null
  account_number: string | null
  holder_name: string | null
  holder_id: string | null
  link: string | null
  notes: string | null
}

export interface PaymentSettings {
  enrollment_hold_hours: number
  order_hold_hours: number
}

export interface ReceiptReading {
  is_receipt: boolean
  amount: string | null
  currency: string | null
  paid_on: string | null
  destination: string | null
  reference: string | null
  payer: string | null
}

// Mirrors PaymentOut
export interface Payment {
  id: string
  client_id: string
  client_name: string | null
  chat_id: string | null // with receipt_message_id: where the receipt is
  subject_kind: PaymentSubjectKind
  subject_id: string
  label: string
  currency: string
  amount_expected: string
  amount_confirmed: string | null
  status: PaymentStatus
  due_at: string
  details_sent_at: string | null
  method_label: string | null
  receipt_message_id: string | null
  receipt_reading: ReceiptReading | null // what the model read: a first look, never a confirmation
  receipt_check: ReceiptCheck | null
  flags: PaymentFlag[]
  received_at: string | null
  decided_by_member_id: string | null
  decided_at: string | null
  reason: string | null
  created_at: string
}

export interface PaymentCounts {
  to_confirm: number
  waiting_for_receipt: number
}

export interface PaymentFilters {
  statuses?: PaymentStatus[]
  clientId?: string
  subjectKind?: PaymentSubjectKind
  subjectId?: string
}

export interface RequestPaymentInput {
  subject_kind: PaymentSubjectKind
  subject_id: string
  amount?: string // required for what has no price yet
  tell_client?: boolean
}

export interface RecordPaymentInput {
  subject_kind: PaymentSubjectKind
  subject_id: string
  amount: string
  method_label?: string
}

export const PAYMENT_REASON_MAX_LENGTH = 500
export const METHOD_LABEL_MAX_LENGTH = 100
export const MAX_HOLD_HOURS = 720

export const METHOD_KIND_LABELS: Record<PaymentMethodKind, string> = {
  BANK_ACCOUNT: 'Bank account',
  DEUNA: 'DeUna',
  CASH: 'Cash',
  OTHER: 'Other',
}

export const SUBJECT_KIND_LABELS: Record<PaymentSubjectKind, string> = {
  ORDER: 'Order',
  ENROLLMENT: 'Enrollment',
  APPOINTMENT: 'Appointment',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Waiting for the receipt',
  RECEIVED: 'To confirm',
  CONFIRMED: 'Paid',
  REJECTED: 'Rejected',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
}

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline'

export function paymentStatusVariant(status: PaymentStatus): BadgeVariant {
  if (status === 'RECEIVED') return 'default'
  if (status === 'CONFIRMED') return 'secondary'
  if (status === 'REJECTED' || status === 'EXPIRED') return 'destructive'
  return 'outline'
}

export const RECEIPT_CHECK_LABELS: Record<ReceiptCheck, string> = {
  MATCHES: 'The amount matches',
  PARTIAL: 'Less than is owed',
  MISMATCH: 'Another amount or currency',
  UNREADABLE: 'Could not be read',
}

export const PAYMENT_FLAG_LABELS: Record<PaymentFlag, string> = {
  DUPLICATE_FILE: 'This same photo was sent for another payment',
  DUPLICATE_REFERENCE: 'This bank reference was used for another payment',
  ACCOUNT_DIFFERS: 'Paid to an account that is not one of the business’s',
}

export const owedLabel = (payment: Pick<Payment, 'amount_expected' | 'currency'>) =>
  formatMoney(payment.amount_expected, payment.currency)

export const paidLabel = (payment: Pick<Payment, 'amount_confirmed' | 'currency'>) =>
  payment.amount_confirmed === null ? '' : formatMoney(payment.amount_confirmed, payment.currency)

// What a member should look at twice: the check unless it matches, then the flags
export function warningsOf(payment: Pick<Payment, 'receipt_check' | 'flags'>): string[] {
  const check = payment.receipt_check && payment.receipt_check !== 'MATCHES' ? [RECEIPT_CHECK_LABELS[payment.receipt_check]] : []
  return [...check, ...payment.flags.map((flag) => PAYMENT_FLAG_LABELS[flag])]
}

export const clientLabel = (payment: Pick<Payment, 'client_name'>) => payment.client_name ?? 'A client'

// Waiting for a member first (oldest first, as the backend sends them), then the rest
export const TO_CONFIRM: PaymentStatus[] = ['RECEIVED']
export const WAITING: PaymentStatus[] = ['PENDING']
export const DECIDED: PaymentStatus[] = ['CONFIRMED', 'REJECTED', 'EXPIRED', 'CANCELLED']
