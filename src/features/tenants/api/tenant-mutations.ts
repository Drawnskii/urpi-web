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

// A module on or off, a role, or a date's hours change what other features answer (an off module's notifications are
// hidden), and their keys aren't this one's to name: what no page is showing is dropped, so a loader
// can't hand it back, and the rest is refetched. The tenant list is among it, before isPending ends: a
// switch never jumps back
function useBusinessMutation<Input>(mutationFn: (input: Input) => Promise<unknown>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.removeQueries({ type: 'inactive' })
      return queryClient.invalidateQueries()
    },
  })
}

export function useChangeBusinessType() {
  return useBusinessMutation(tenantApi.changeBusinessType)
}

export function useSwitchBusinessModule() {
  return useBusinessMutation(tenantApi.switchBusinessModule)
}

export function useChangeMemberRole() {
  return useBusinessMutation(tenantApi.changeMemberRole)
}

export function useSetScheduleOverrides() {
  return useBusinessMutation(tenantApi.setScheduleOverrides)
}

export function useRemoveScheduleOverrides() {
  return useBusinessMutation(tenantApi.removeScheduleOverrides)
}
