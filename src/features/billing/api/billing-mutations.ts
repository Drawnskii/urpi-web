import { useMutation, useQueryClient } from '@tanstack/react-query'

import { billingApi } from './billing-api'
import { billingKeys } from './billing-queries'

// Named after the backend's use cases

// The caller sends the owner to Payphone, at once or after showing what another plan costs
export function useStartCheckout() {
  return useMutation({ mutationFn: billingApi.startCheckout })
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
