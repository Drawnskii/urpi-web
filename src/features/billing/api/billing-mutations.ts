import { useMutation, useQueryClient } from '@tanstack/react-query'

import { billingApi } from './billing-api'
import { billingKeys } from './billing-queries'

// Named after the backend's use cases

// Payphone's form takes the whole window: it refuses a frame, and sends the owner back to /billing/return
export function useStartCheckout() {
  return useMutation({
    mutationFn: billingApi.startCheckout,
    onSuccess: ({ pay_url }) => window.location.assign(pay_url),
  })
}

export function useSetBillingDetails() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: billingApi.setDetails,
    onSuccess: (details) => queryClient.setQueryData(billingKeys.details(), details),
  })
}

export function useSetRenewal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: billingApi.setRenewal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: billingKeys.all }),
  })
}
