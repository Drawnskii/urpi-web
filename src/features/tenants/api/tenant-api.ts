import { http } from '@/shared/api'

import type { Business, BusinessModule, BusinessType } from '../model/business'
import type { ScheduleOverrideDay, ScheduleOverridesInput } from '../model/schedule-override'
import type {
  AddTenantInput,
  BusinessDetails,
  BusinessDetailsInput,
  Invitation,
  InviteMemberInput,
  MemberRoleChange,
  TenantMember,
  UserTenant,
} from '../model/tenant'

// Named after the backend's use cases: ListUserTenants, AddTenant, ListTenantMembers,
// ChangeMemberRole, RemoveMember, ListInvitations, InviteMember, RevokeInvitation, AcceptInvitation,
// ChangeBusinessType, SwitchBusinessModule, ListScheduleOverrides, ReplaceScheduleOverrides,
// GetBusinessDetails, ChangeBusinessDetails, SetBusinessLogo, DeleteBusiness, and the export.
// No X-Tenant-ID needed for /tenants nor to accept an invitation:
// those routes are how the user gets one to send
export const tenantApi = {
  // The current business's members (X-Tenant-ID), oldest first, with their names and roles
  members: () => http<TenantMember[]>('/members'),

  // 204. 409 LastOwnerError: the business keeps an owner
  changeMemberRole: ({ member_id, role }: MemberRoleChange) =>
    http<void>(`/members/${member_id}/role`, { method: 'PUT', body: { role } }),

  // 204. 409 LastOwnerError
  removeMember: (memberId: string) => http<void>(`/members/${memberId}`, { method: 'DELETE' }),

  // The current business's, the expired ones too
  invitations: () => http<Invitation[]>('/invitations'),

  // Again for one invited: a new link, the old one stops working. 409 AlreadyMemberError or SeatLimitReachedError,
  // 503 InvitationEmailUnavailableError
  invite: (input: InviteMemberInput) => http<Invitation>('/invitations', { method: 'POST', body: input }),

  // 204. 404 TenantInvitationNotFoundError: accepted or revoked already
  revokeInvitation: (invitationId: string) => http<void>(`/invitations/${invitationId}`, { method: 'DELETE' }),

  // Joins the business the emailed link names. 404 once it expired or was taken back, 403
  // InvitationForAnotherEmailError: signed in with another address
  acceptInvitation: (token: string) =>
    http<{ tenant_id: string }>('/invitations/accept', { method: 'POST', body: { token } }),

  // The signed-in user's businesses, oldest first. Empty: they have none yet (onboarding)
  list: () => http<UserTenant[]>('/tenants'),

  // 201: the business, with the user as its OWNER. 409 TenantLimitReachedError: they own the most allowed
  add: (input: AddTenantInput) => http<UserTenant>('/tenants', { method: 'POST', body: input }),

  details: () => http<BusinessDetails>('/business/details'),

  // 204. 422 InvalidTenantError
  changeDetails: (input: BusinessDetailsInput) => http<void>('/business/details', { method: 'PUT', body: input }),

  // 204. A PNG or JPEG of 200 KB at most (422 InvalidImageError); null removes it
  setLogo: (logo: File | null) => {
    if (!logo) return http<void>('/business/logo', { method: 'DELETE' })
    const body = new FormData()
    body.set('file', logo)
    return http<void>('/business/logo', { method: 'PUT', body })
  },

  // 204: nobody opens the current business again. name: its own, typed (422 BusinessNameMismatchError)
  deleteBusiness: (name: string) => http<void>('/business/delete', { method: 'POST', body: { name } }),

  // A ZIP of the current business's data
  exportData: () => http<Blob>('/business/export', { asFile: true }),

  // The current business's. The new type's modules go on
  changeBusinessType: (business_type: BusinessType) =>
    http<Business>('/business/type', { method: 'PUT', body: { business_type } }),

  // The current business's. Off, the agent loses the module's tools
  switchBusinessModule: ({ module, enabled }: { module: BusinessModule; enabled: boolean }) =>
    http<Business>(`/business/modules/${module}`, { method: 'PUT', body: { enabled } }),

  // The current business's dates from one day to the other whose hours differ from the week's
  listScheduleOverrides: (from: string, to: string) =>
    http<ScheduleOverrideDay[]>('/business/schedule-overrides', { params: { from, to } }),

  // Closes the dates, or gives them their own hours (62 days at most, none past). 403 MissingPermissionError (needs
  // MANAGE_AGENT), 422 InvalidScheduleError
  setScheduleOverrides: (input: ScheduleOverridesInput) =>
    http<ScheduleOverrideDay[]>('/business/schedule-overrides', { method: 'PUT', body: input }),

  // 204: the dates go back to the week's hours
  removeScheduleOverrides: ({ from, to }: { from: string; to: string }) =>
    http<void>('/business/schedule-overrides', { method: 'DELETE', params: { from, to } }),
}
