import type { BillingDetails } from '@/features/billing'

export type InvoiceStatus = 'PENDING' | 'SENT' | 'AUTHORIZED' | 'REJECTED' | 'ANNULLED' | 'DISCARDED'
export type DocumentType = 'INVOICE' | 'CREDIT_NOTE'
export type PaymentForm = '01' | '16' | '19' | '20' // the SRI's table 24
export type Environment = 1 | 2 // the SRI's: 1 its tests, 2 production
type SriState = 'AUTHORIZED' | 'NOT_AUTHORIZED' | 'PENDING_ANNULMENT' | 'ANNULLED' | 'UNKNOWN'

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  PENDING: 'To send',
  SENT: 'Waiting for the SRI',
  AUTHORIZED: 'Authorized',
  REJECTED: 'Refused',
  ANNULLED: 'Annulled',
  DISCARDED: 'Discarded',
}

export const DOCUMENT_LABELS: Record<DocumentType, string> = { INVOICE: 'Factura', CREDIT_NOTE: 'Nota de crédito' }

export const PAYMENT_FORMS: Record<PaymentForm, string> = {
  '01': 'Cash',
  '16': 'Debit card',
  '19': 'Credit card',
  '20': 'Transfer or Payphone',
}

export const ENVIRONMENTS: Record<`${Environment}`, string> = { '1': 'Test', '2': 'Production' }

// The rates the SRI has a code for
export const IVA_OPTIONS: Record<string, string> = Object.fromEntries(
  [0, 5, 12, 13, 14, 15].map((rate) => [String(rate), `${rate}%`]),
)

export const SRI_ANSWERS: Record<SriState, string> = {
  AUTHORIZED: 'it is still authorized',
  NOT_AUTHORIZED: 'it is not authorized',
  PENDING_ANNULMENT: 'the annulment waits for the buyer to accept it',
  ANNULLED: 'it is annulled',
  UNKNOWN: 'it can’t say for this date',
}

// Mirrors LineOut and LineBody: the price before IVA. Decimals are strings
export interface InvoiceLine {
  description: string
  quantity: string
  unit_price: string
  iva_rate: number
}

interface TaxTotal {
  iva_rate: number
  base: string
  vat: string
}

// Mirrors AdminInvoiceOut: a factura or a nota de crédito
export interface AdminInvoice {
  invoice_id: string
  document_type: DocumentType
  tenant_id: string | null
  charge_id: string | null
  environment: Environment
  number: string
  access_key: string // its authorization number too
  status: InvoiceStatus
  buyer: BillingDetails
  lines: InvoiceLine[]
  taxes: TaxTotal[]
  total: string
  issued_at: string
  authorized_at: string | null
  emailed_at: string | null
  annulled_at: string | null
  annulment_note: string | null
  messages: string[] // the SRI's, when it refused it
  modified_number: string | null // a credit note's invoice, and why
  reason: string | null
  annul_until: string | null // "2027-01-07", while it can still be annulled online
  creditable: string // what a credit note may still take off it
}

// An approved payment no invoice stands for
export interface Uninvoiced {
  charge_id: string
  tenant_id: string
  amount: string
  paid_at: string
}

export interface InvoiceList {
  environment: Environment // the one listed
  invoices: AdminInvoice[]
  totals: TaxTotal[] // of the authorized ones, credit notes taken off
  annulled_total: string
  uninvoiced: Uninvoiced[]
}

export interface ManualInvoiceInput {
  buyer: BillingDetails
  payment_form: PaymentForm
  lines: InvoiceLine[] // none with a charge: its amount is invoiced
  tenant_id: string | null
  charge_id: string | null
}

export interface AnnulmentAnswer {
  state: SriState
  annulled: boolean
}

// How long a payment has waited for its invoice: "today", "1 day", "4 days"
export function age(iso: string, now = new Date()) {
  const days = Math.floor((now.getTime() - Date.parse(iso)) / 86_400_000)
  if (days <= 0) return 'today'
  return days === 1 ? '1 day' : `${days} days`
}

// The SRI has answered, or staff closed it: nothing moves it by itself
export function isSettled({ status }: Pick<AdminInvoice, 'status'>) {
  return status !== 'PENDING' && status !== 'SENT'
}

// What staff may do with one. Consumidor final can be neither annulled nor credited
export function invoiceActions(invoice: Pick<AdminInvoice, 'status' | 'buyer' | 'document_type' | 'creditable'>) {
  const { status, buyer, document_type, creditable } = invoice
  const wasAuthorized = status === 'AUTHORIZED' || status === 'ANNULLED'
  const isCorrectable = status === 'AUTHORIZED' && buyer.id_type !== 'FINAL_CONSUMER'
  return {
    ride: wasAuthorized,
    email: wasAuthorized,
    fix: status === 'REJECTED',
    creditNote: isCorrectable && document_type === 'INVOICE' && Number(creditable) > 0,
    annul: isCorrectable,
  }
}
