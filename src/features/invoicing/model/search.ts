import type { Environment, InvoiceStatus } from './invoicing'
import { STATUS_LABELS } from './invoicing'

// What the list is filtered by, as the address says it
export interface InvoiceSearch {
  month: string | null // "2026-12"; null: every month
  status: InvoiceStatus | null
  tenant_id: string | null
  environment: Environment | null // null: the one in use
}

const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const MONTHS_OFFERED = 24

function monthValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// This month unless the address names another, or "all"
export function invoiceSearch(params: URLSearchParams, now = new Date()): InvoiceSearch {
  const month = params.get('month') ?? monthValue(now)
  const status = params.get('status')
  const environment = Number(params.get('environment'))
  return {
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : null,
    status: status && Object.hasOwn(STATUS_LABELS, status) ? (status as InvoiceStatus) : null,
    tenant_id: params.get('business'),
    environment: environment === 1 || environment === 2 ? environment : null,
  }
}

// Every month, then this one and those before it
export function monthOptions(now = new Date()): Record<string, string> {
  const months = Array.from({ length: MONTHS_OFFERED }, (_, back) => new Date(now.getFullYear(), now.getMonth() - back, 1))
  return { all: 'All months', ...Object.fromEntries(months.map((month) => [monthValue(month), monthName.format(month)])) }
}
