import { useMutation, useQueryClient } from '@tanstack/react-query'

import { bookingKeys } from '@/features/bookings'
import { classesKeys } from '@/features/classes'

import type { PaymentMethodInput, PaymentSettings, RecordPaymentInput, RequestPaymentInput } from '../model/payments'
import { paymentsApi } from './payments-api'
import { paymentsKeys } from './payments-queries'

// A decision changes the payments, the badge and (a confirmation, or a recorded payment) the order or the enrollment it
// was for: all are read again
function useRefreshPayments() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: paymentsKeys.all }),
      queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
      queryClient.invalidateQueries({ queryKey: classesKeys.all }),
    ])
}

export function useRequestPayment() {
  const refresh = useRefreshPayments()
  return useMutation({ mutationFn: (input: RequestPaymentInput) => paymentsApi.request(input), onSuccess: refresh })
}

export function useRecordPayment() {
  const refresh = useRefreshPayments()
  return useMutation({ mutationFn: (input: RecordPaymentInput) => paymentsApi.record(input), onSuccess: refresh })
}

export function useConfirmPayment() {
  const refresh = useRefreshPayments()
  return useMutation({
    mutationFn: ({ paymentId, amount }: { paymentId: string; amount?: string }) => paymentsApi.confirm(paymentId, amount),
    // Decided by someone else meanwhile (400): the list is read again either way
    onSettled: refresh,
  })
}

export function useRejectPayment() {
  const refresh = useRefreshPayments()
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) => paymentsApi.reject(paymentId, reason),
    onSettled: refresh,
  })
}

export function useCancelPayment() {
  const refresh = useRefreshPayments()
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason?: string }) => paymentsApi.cancel(paymentId, reason),
    onSettled: refresh,
  })
}

function useRefreshSetup() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: paymentsKeys.all })
}

export function useAddMethod() {
  const refresh = useRefreshSetup()
  return useMutation({ mutationFn: (input: PaymentMethodInput) => paymentsApi.addMethod(input), onSuccess: refresh })
}

export function useChangeMethod() {
  const refresh = useRefreshSetup()
  return useMutation({
    mutationFn: ({ methodId, ...input }: PaymentMethodInput & { methodId: string; is_active: boolean }) =>
      paymentsApi.changeMethod(methodId, input),
    onSuccess: refresh,
  })
}

export function useRemoveMethod() {
  const refresh = useRefreshSetup()
  return useMutation({ mutationFn: (methodId: string) => paymentsApi.removeMethod(methodId), onSuccess: refresh })
}

export function useChangePaymentSettings() {
  const refresh = useRefreshSetup()
  return useMutation({
    mutationFn: (settings: PaymentSettings) => paymentsApi.changeSettings(settings),
    onSuccess: refresh,
  })
}
