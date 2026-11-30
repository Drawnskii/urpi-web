import { http } from '@/shared/api'

import type { Business, BusinessModule, BusinessType } from '../model/business'
import type { AddTenantInput, MemberRoleChange, TenantMember, UserTenant } from '../model/tenant'

// Named after the backend's use cases: ListUserTenants, AddTenant, ListTenantMembers,
// ChangeMemberRole, ChangeBusinessType, SwitchBusinessModule. No X-Tenant-ID needed for /tenants:
// those routes are how the user gets one to send
export const tenantApi = {
  // The current business's members (X-Tenant-ID), oldest first, with their names and roles
  members: () => http<TenantMember[]>('/members'),

  // 204. 409 LastOwnerError: the business keeps an owner
  changeMemberRole: ({ member_id, role }: MemberRoleChange) =>
    http<void>(`/members/${member_id}/role`, { method: 'PUT', body: { role } }),

  // The signed-in user's businesses, oldest first. Empty: they have none yet (onboarding)
  list: () => http<UserTenant[]>('/tenants'),

  // 201: the business, with the user as its OWNER. 409 TenantLimitReachedError: they own the most allowed
  add: (input: AddTenantInput) => http<UserTenant>('/tenants', { method: 'POST', body: input }),

  // The current business's. The new type's modules go on
  changeBusinessType: (business_type: BusinessType) =>
    http<Business>('/business/type', { method: 'PUT', body: { business_type } }),

  // The current business's. Off, the agent loses the module's tools
  switchBusinessModule: ({ module, enabled }: { module: BusinessModule; enabled: boolean }) =>
    http<Business>(`/business/modules/${module}`, { method: 'PUT', body: { enabled } }),
}
