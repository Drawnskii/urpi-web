import { useMutation, useQueryClient } from '@tanstack/react-query'

import { leavePage } from '@/shared/api'

import type { TenantAction } from '../model/tenants'
import { platformApi } from './platform-api'
import { platformQueries } from './platform-queries'

// Its secret is only in this answer. Refused (set up meanwhile)? Reading the staff member again moves on
export function useEnroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: platformApi.enroll,
    onError: () => queryClient.invalidateQueries({ queryKey: platformQueries.me().queryKey }),
  })
}

// Read again however it went: accepted, or refused because the access was taken away meanwhile
export function useVerifyCode() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: platformApi.verify,
    onSettled: () => queryClient.invalidateQueries({ queryKey: platformQueries.me().queryKey }),
  })
}

// However it went, the business and the audit log are read again
export function useTenantAction(tenantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: TenantAction) => platformApi.act(tenantId, action),
    onSettled: () => queryClient.invalidateQueries({ queryKey: platformQueries.all() }),
  })
}

export function useAdminSignOut() {
  return useMutation({
    mutationFn: async () => {
      // Refused for someone who isn't staff, and nothing to end then: signing out goes on
      await platformApi.endSession().catch(() => {})
      return platformApi.logout()
    },
    onSuccess: ({ logout_url }) => leavePage(logout_url),
  })
}
