import type { BillingDetails } from '@/features/billing'
import { http } from '@/shared/api'

import type {
  AdminInvoice,
  AnnulmentAnswer,
  Environment,
  InvoiceLine,
  InvoiceList,
  ManualInvoiceInput,
} from '../model/invoicing'
import type { InvoiceSearch } from '../model/search'
import type { Setup, SetupInput } from '../model/setup'

const invoice = (invoiceId: string) => `/admin/invoices/${invoiceId}`
const file = (path: string) => http<Blob>(path, { asFile: true })

export const invoicingApi = {
  getSetup: () => http<Setup>('/admin/invoicing/setup'),
  // 422 InvalidInvoicingSetupError
  saveSetup: (input: SetupInput) => http<Setup>('/admin/invoicing/setup', { method: 'PUT', body: input }),
  // 400 InvoiceSigningError: the file, the password or its dates
  uploadCertificate: ({ certificate, password }: { certificate: File; password: string }) => {
    const form = new FormData()
    form.set('file', certificate)
    form.set('password', password)
    return http<Setup>('/admin/invoicing/certificate', { method: 'PUT', body: form })
  },
  // 422 InvalidInvoicingSetupError: production before everything is ready and tested
  setEnvironment: (environment: Environment) =>
    http<Setup>('/admin/invoicing/environment', { method: 'PUT', body: { environment } }),
  sendTest: () => http<AdminInvoice>('/admin/invoicing/test', { method: 'POST' }),

  list: (search: InvoiceSearch) => http<InvoiceList>('/admin/invoices', { params: { ...search } }),
  get: (invoiceId: string) => http<AdminInvoice>(invoice(invoiceId)),
  exportFile: (kind: 'csv' | 'zip', search: InvoiceSearch) =>
    http<Blob>(`/admin/invoices/export.${kind}`, { params: { ...search }, asFile: true }),
  xml: (invoiceId: string) => file(`${invoice(invoiceId)}/xml`),
  ride: (invoiceId: string) => file(`${invoice(invoiceId)}/ride`),
  issue: (input: ManualInvoiceInput) => http<AdminInvoice>('/admin/invoices', { method: 'POST', body: input }),
  preview: (input: ManualInvoiceInput) =>
    http<Blob>('/admin/invoices/preview', { method: 'POST', body: input, asFile: true }),
  resend: ({ invoiceId, to }: { invoiceId: string; to: string }) =>
    http<void>(`${invoice(invoiceId)}/email`, { method: 'POST', body: { to } }),
  retry: ({ invoiceId, buyer }: { invoiceId: string; buyer: BillingDetails }) =>
    http<AdminInvoice>(`${invoice(invoiceId)}/retry`, { method: 'POST', body: buyer }),
  discard: (invoiceId: string) => http<void>(`${invoice(invoiceId)}/discard`, { method: 'POST' }),
  issueCreditNote: ({ invoiceId, ...body }: { invoiceId: string; reason: string; lines: InvoiceLine[] }) =>
    http<AdminInvoice>(`${invoice(invoiceId)}/credit-note`, { method: 'POST', body }),
  // 503 TaxAuthorityUnavailableError
  confirmAnnulment: ({ invoiceId, note }: { invoiceId: string; note: string | null }) =>
    http<AnnulmentAnswer>(`${invoice(invoiceId)}/annulment`, { method: 'POST', body: { note } }),

  getTaxData: (tenantId: string) => http<BillingDetails | null>(`/admin/tenants/${tenantId}/billing-details`),
  setTaxData: (tenantId: string, details: BillingDetails) =>
    http<BillingDetails>(`/admin/tenants/${tenantId}/billing-details`, { method: 'PUT', body: details }),
}
