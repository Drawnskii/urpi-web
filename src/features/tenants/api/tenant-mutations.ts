import { useMutation, useQueryClient } from '@tanstack/react-query'

import { setCurrentTenant } from '../model/current-tenant-store'
import { tenantApi } from './tenant-api'
import { tenantKeys } from './tenant-queries'

// The new business becomes the current one. The list is refetched before isPending ends, so the
// route guard finds it there on the next navigation
export function useAddTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: tenantApi.add,
    onSuccess: (tenant) => {
      setCurrentTenant(tenant.tenant_id)
      return queryClient.invalidateQueries({ queryKey: tenantKeys.list() })
    },
  })
}

// The business's type and modules are part of the tenant list: it's refetched before isPending ends,
// so a switch never jumps back
function useBusinessMutation<Input>(mutationFn: (input: Input) => Promise<unknown>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tenantKeys.list() }),
  })
}

export function useChangeBusinessType() {
  return useBusinessMutation(tenantApi.changeBusinessType)
}

export function useSwitchBusinessModule() {
  return useBusinessMutation(tenantApi.switchBusinessModule)
}
