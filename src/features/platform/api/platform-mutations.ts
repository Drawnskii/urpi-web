import { useMutation, useQueryClient } from '@tanstack/react-query'

import { leavePage } from '@/shared/api'

import type { PublishAnnouncementInput } from '../model/config'
import type { PlanFields } from '../model/plans'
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

// However each one went, the business and the audit log are read again
function useSupportChange<Input, Answer>(change: (input: Input) => Promise<Answer>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => queryClient.invalidateQueries({ queryKey: platformQueries.all() }),
  })
}

export const useStartSupport = (tenantId: string) =>
  useSupportChange((input: { reason: string; minutes: number }) => platformApi.startSupport(tenantId, input))
export const useSupportLink = (tenantId: string) =>
  useSupportChange((sessionId: string) => platformApi.supportLink(tenantId, sessionId))
export const useEndSupportSession = (tenantId: string) =>
  useSupportChange((sessionId: string) => platformApi.endSupport(tenantId, sessionId))

// However it went, the notices and the audit log are read again
export function usePublishAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: PublishAnnouncementInput) => platformApi.publishAnnouncement(input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: platformQueries.all() }),
  })
}

export function useEndAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (announcementId: string) => platformApi.endAnnouncement(announcementId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: platformQueries.all() }),
  })
}

// isNew: a plan is added under that code, else the one with it is changed. However it went, the plans and the audit
// log are read again
export function useSavePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ code, isNew, fields }: { code: string; isNew?: boolean; fields: PlanFields }) => {
      if (isNew) await platformApi.createPlan({ ...fields, code })
      else await platformApi.updatePlan(code, fields)
    },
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
