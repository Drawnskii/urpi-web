import { useMutation, useQueryClient } from '@tanstack/react-query'

import { leavePage } from '@/shared/api'
import { downloadFile, resizeImage } from '@/shared/lib'

import { resetCurrentTenant, setCurrentTenant } from '../model/current-tenant-store'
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

export function useRemoveMember() {
  return useBusinessMutation(tenantApi.removeMember)
}

// Refetched however it ends: a refusal may mean the list on screen is old (accepted meanwhile)
function useInvitationMutation<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: tenantKeys.invitations() }),
  })
}

export function useInviteMember() {
  return useInvitationMutation(tenantApi.invite)
}

export function useRevokeInvitation() {
  return useInvitationMutation(tenantApi.revokeInvitation)
}

// The business joined becomes the current one. The page then reloads into it
export function useAcceptInvitation() {
  return useMutation({
    mutationFn: tenantApi.acceptInvitation,
    onSuccess: ({ tenant_id }) => setCurrentTenant(tenant_id),
  })
}

// The name shows in the switcher, and the time zone moves what the calendar offers
export function useChangeBusinessDetails() {
  return useBusinessMutation(tenantApi.changeDetails)
}

// Shrunk here first: the backend keeps a small picture only
export function useSetBusinessLogo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (file: File | null) =>
      tenantApi.setLogo(file && (await resizeImage(file, { size: 256, type: 'image/png' }))),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tenantKeys.details() }),
  })
}

export function useExportData() {
  return useMutation({
    mutationFn: tenantApi.exportData,
    onSuccess: (file) => downloadFile(file, 'urpi-export.zip'),
  })
}

// A full page load afterwards: everything cached was the deleted business's. The app then opens another of the
// user's businesses, or asks for a new one
export function useDeleteBusiness() {
  return useMutation({
    mutationFn: tenantApi.deleteBusiness,
    onSuccess: () => {
      resetCurrentTenant()
      leavePage('/dashboard')
    },
  })
}

export function useSetScheduleOverrides() {
  return useBusinessMutation(tenantApi.setScheduleOverrides)
}

export function useRemoveScheduleOverrides() {
  return useBusinessMutation(tenantApi.removeScheduleOverrides)
}
