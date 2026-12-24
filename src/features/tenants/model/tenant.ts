// Mirrors app/modules/tenant/api/schemas.py. The user's word for a tenant is "business": say that in the UI
import type { Business, BusinessModule, BusinessType } from './business'

// SUPPORT: Urpi's staff inside the business, only through a support session. Never one of the team
export type TenantMemberRole = 'OWNER' | 'MEMBER' | 'SUPPORT'

// What a role may do beyond the daily work. Which role may do which is the backend's (ROLE_PERMISSIONS):
// it answers each business's list, and 403 MissingPermissionError to whoever lacks one
export type Permission =
  | 'MANAGE_BUSINESS'
  | 'MANAGE_AGENT'
  | 'MANAGE_WHATSAPP'
  | 'MANAGE_TEMPLATES'
  | 'MANAGE_TEAM'
  | 'MANAGE_BILLING'

// Mirrors UserTenantOut: one of the signed-in user's businesses, for the picker.
// member_id is informative: the backend takes the member from the session, never from the browser
export interface UserTenant extends Business {
  tenant_id: string
  name: string
  member_id: string
  role: TenantMemberRole
  permissions: Permission[]
  suspended: boolean // by Urpi's staff: the member reads, and writes are refused
}

// Mirrors TenantMemberOut (GET /members): a teammate, named for who wrote a reply or is writing one,
// with their role. Names only, never the email; WorkOS doesn't require either part
export interface TenantMember {
  member_id: string
  role: TenantMemberRole
  first_name: string | null
  last_name: string | null
}

// Mirrors ChangeMemberRoleIn, with whose role it is
export interface MemberRoleChange {
  member_id: string
  role: TenantMemberRole
}

// Mirrors AddTenantIn. The owner comes from the session, never the body
export interface AddTenantInput {
  name: string
  timezone: string // IANA name, the browser's own: Intl.DateTimeFormat().resolvedOptions().timeZone
  business_type: BusinessType // turns its modules on
}

// Limits copied from the backend (TENANT_NAME_MAX_LENGTH), for client-side checks
export const TENANT_NAME_MAX_LENGTH = 255

export function can(tenant: UserTenant | null, permission: Permission) {
  return tenant?.permissions.includes(permission) ?? false
}

// The pages only some members open: the sidebar, the route guard and links to them ask canOpen
const PAGE_PERMISSIONS: Partial<Record<string, Permission>> = {
  '/agent': 'MANAGE_AGENT',
  '/billing': 'MANAGE_BILLING',
  '/billing/return': 'MANAGE_BILLING',
  '/business': 'MANAGE_BUSINESS',
  '/templates': 'MANAGE_TEMPLATES',
  '/whatsapp': 'MANAGE_WHATSAPP',
}

// The pages of some modules: they open only while the business has one of them on (the backend says 403 otherwise)
const PAGE_MODULES: Partial<Record<string, BusinessModule[]>> = {
  '/calendar': ['APPOINTMENTS', 'CLASSES'],
  '/orders': ['ORDERS'],
}

export function canOpen(tenant: UserTenant | null, path: string) {
  // A member's own alerts: a support session has none. Money is the owner's, never staff's
  if ((path === '/notifications' || path.startsWith('/billing')) && isSupport(tenant)) return false
  const needed = PAGE_PERMISSIONS[path]
  const modules = PAGE_MODULES[path]
  return (!needed || can(tenant, needed)) && (!modules || modules.some((module) => tenant?.modules.includes(module)))
}

export function isSupport(tenant: UserTenant | null) {
  return tenant?.role === 'SUPPORT'
}

// Whether opening a chat or typing in it may tell its client (blue ticks, "typing…"): not from a suspended business,
// and never from a support visit
export function signalsClient(tenant: UserTenant | null) {
  return !tenant?.suspended && !isSupport(tenant)
}

// The people of the business: Urpi's support rows name what staff wrote, and are not listed or picked
export function teamOf(members: TenantMember[]) {
  return members.filter((member) => member.role !== 'SUPPORT')
}

const ROLE_LABELS: Record<TenantMemberRole, string> = { OWNER: 'Owner', MEMBER: 'Member', SUPPORT: 'Urpi Support' }

export function roleLabel(role: TenantMemberRole) {
  return ROLE_LABELS[role]
}

// The role a member can be given instead of theirs
export function otherRole(role: TenantMemberRole): TenantMemberRole {
  return role === 'OWNER' ? 'MEMBER' : 'OWNER'
}

// What to say before giving a member that role. name: null for oneself
export function describeRoleChange(role: TenantMemberRole, name: string | null) {
  const who = name ?? 'You'
  if (role === 'OWNER') {
    return {
      action: 'Make owner',
      effect: `${who} will be able to change everything: the business, WhatsApp, templates and roles, yours too.`,
    }
  }
  return {
    action: 'Make member',
    effect: `${who} will keep chats, appointments and orders, and lose the business’s settings.`,
  }
}

// What to call a teammate without a name
export const UNNAMED_MEMBER = 'A teammate'

// "Ana García": the parts they have; null without a name
export function memberFullName(member: TenantMember) {
  return [member.first_name, member.last_name].filter(Boolean).join(' ') || null
}

// "Ana", for short labels ("Ana: …", "Ana is responding"); the last name if that's all there is
export function memberShortName(member: TenantMember) {
  return member.first_name || member.last_name || null
}

// One letter standing in for the business's logo (businesses have none yet)
export function tenantInitial(tenant: UserTenant) {
  return tenant.name.trim().charAt(0).toUpperCase()
}
