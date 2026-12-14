import { http } from '@/shared/api'

import type {
  Payment,
  PaymentCounts,
  PaymentFilters,
  PaymentMethod,
  PaymentMethodInput,
  PaymentSettings,
  RecordPaymentInput,
  RequestPaymentInput,
} from '../model/payments'

// Any member reads and does the daily work (ask, record, confirm, reject, cancel); the methods and the hours to pay
// are set by whoever manages the business: 403 MissingPermissionError
export const paymentsApi = {
  // Newest first; those to confirm (status RECEIVED alone) oldest first, the order to work through them
  list: (filters: PaymentFilters = {}) =>
    http<Payment[]>('/payments', {
      params: {
        status: filters.statuses,
        client_id: filters.clientId,
        subject_kind: filters.subjectKind,
        subject_id: filters.subjectId,
      },
    }),

  counts: () => http<PaymentCounts>('/payments/summary'),

  // 201. 404 NothingToPay… as 422, 409 PaymentAlreadyOpenError (one is open), 422 InvalidPaymentError (no price yet and
  // no amount given)
  request: (input: RequestPaymentInput) => http<Payment>('/payments', { method: 'POST', body: input }),

  // 201, confirmed as it is made: cash, or a transfer a member saw. Does what a confirmation does
  record: (input: RecordPaymentInput) => http<Payment>('/payments/record', { method: 'POST', body: input }),

  // 400 InvalidPaymentTransitionError (decided already), and what the order or enrollment refuses (cancelled meanwhile)
  confirm: (paymentId: string, amount?: string) =>
    http<Payment>(`/payments/${paymentId}/confirm`, { method: 'POST', body: { amount } }),

  // The client is told why and asked again. 400 when it has no receipt or was decided
  reject: (paymentId: string, reason: string) =>
    http<Payment>(`/payments/${paymentId}/reject`, { method: 'POST', body: { reason } }),

  // Nobody owes it any more: the client is not told
  cancel: (paymentId: string, reason?: string) =>
    http<Payment>(`/payments/${paymentId}/cancel`, { method: 'POST', body: { reason } }),

  listMethods: () => http<PaymentMethod[]>('/payments/methods'),

  // 409 DuplicatePaymentMethodError (the name is taken), 422 what a client needs to pay it is missing
  addMethod: (input: PaymentMethodInput) => http<PaymentMethod>('/payments/methods', { method: 'POST', body: input }),

  changeMethod: (methodId: string, input: PaymentMethodInput & { is_active: boolean }) =>
    http<PaymentMethod>(`/payments/methods/${methodId}`, { method: 'PUT', body: input }),

  removeMethod: (methodId: string) => http<void>(`/payments/methods/${methodId}`, { method: 'DELETE' }),

  getSettings: () => http<PaymentSettings>('/payments/settings'),

  // Whole. 422 the hours out of 1 to 720
  changeSettings: (settings: PaymentSettings) => http<PaymentSettings>('/payments/settings', { method: 'PUT', body: settings }),
}
