// The businesses as Urpi's staff see them (GET /admin/tenants). Money is a decimal string of US dollars; the
// month is UTC's, the same on the list and on a business's page
import { PLAN_STATUS_LABELS, type BusinessLock, type Entitlements } from '@/features/billing'
import type { UsagePurpose } from '@/features/stats'
import type { SupportSession } from '@/features/support'
import { BUSINESS_TYPES, type BusinessModule, type BusinessType, type Invitation } from '@/features/tenants'
import { formatShortDate } from '@/shared/lib'

export type ConnectionStatus = 'CONNECTING' | 'ACTIVE' | 'DISCONNECTED'

// Mirrors ConnectionOut
interface Connection {
  status: ConnectionStatus
  phone_number: string
  payment_method_ready: boolean
  templates_override: boolean | null // null: follows the payment method
  templates_enabled: boolean
}

// Mirrors TenantRowOut
export interface TenantRow {
  tenant_id: string
  name: string
  business_type: BusinessType
  modules: BusinessModule[]
  created_at: string
  suspended_at: string | null
  suspension_reason: string | null
  connection: Connection | null // null: never connected a number
  agent_messages: number
  ai_cost_usd: string
  last_activity_at: string | null
  failed_sends: number // the last 7 days
  subscription: Entitlements | null // null: no plan yet; a pilot starts one
  country: string // ISO 3166-1, one of COUNTRIES
  lock: BusinessLock | null // why nobody in it can save anything
}

// Mirrors TenantPageOut
export interface TenantPage extends TenantRow {
  agent_mode: 'OFF' | 'ALWAYS' | 'OUTSIDE_HOURS'
  members: { email: string; first_name: string | null; last_name: string | null; role: 'OWNER' | 'MEMBER' }[]
  invitations: Invitation[] // asked to join, not yet in
  templates: { id: string; name: string; language: string; category: string; status: string }[]
  replies: number
  cost_per_reply_usd: string | null
  usage_by_purpose: { purpose: UsagePurpose; calls: number; failed: number; cost_usd: string }[]
  recent_failed_sends: { failed_at: string; reason: string }[]
  features: { flag: string; enabled: boolean; switched: boolean }[] // switched: staff set it, else the default
  support_access_allowed: boolean // false: a support session waits for the owner's approval
  support_sessions: SupportSession[] // those waiting or running
}

// How long a support session may be started for, by its minutes; 30 unless picked
export type SupportMinutes = '30' | '60' | '120' | '240'

export const SUPPORT_MINUTES: Record<SupportMinutes, string> = {
  30: '30 minutes',
  60: '1 hour',
  120: '2 hours',
  240: '4 hours',
}

// What staff can do to a business
export type TenantAction =
  | { kind: 'suspend'; reason: string }
  | { kind: 'reactivate' }
  | { kind: 'templates'; enabled: boolean | null }
  | { kind: 'sync-templates' }
  | { kind: 'retry-connection' }
  | { kind: 'agent-off' }
  | { kind: 'feature'; flag: string; enabled: boolean | null } // null: follow the default again
  | { kind: 'pilot'; until: string; plan: string }
  | { kind: 'plan'; plan: string } // at once, without charging
  | { kind: 'resend-invitation'; invitationId: string }

export const SUSPENSION_REASON_MAX_LENGTH = 500

// A pilot runs to the end of the day picked, by the clock of whoever picks it (Urpi's staff, in Ecuador)
export const pilotUntil = (day: string) => new Date(`${day}T23:59:59`).toISOString()

// Where the business stands with its plan, and until when it is covered
export function planLine(subscription: Entitlements | null, now = new Date()) {
  if (!subscription?.status) return 'No plan'
  const { status, covered_until } = subscription
  if (!covered_until) return PLAN_STATUS_LABELS[status]
  const verb = new Date(covered_until) > now ? 'ends' : 'ended'
  return `${PLAN_STATUS_LABELS[status]} · ${verb} ${formatShortDate(covered_until, now)}`
}

export const TYPE_LABELS = Object.fromEntries(BUSINESS_TYPES.map(({ value, label }) => [value, label])) as Record<BusinessType, string>

export const CONNECTION_LABELS: Record<ConnectionStatus | 'NONE', string> = {
  ACTIVE: 'Connected',
  CONNECTING: 'Connecting',
  DISCONNECTED: 'Disconnected',
  NONE: 'No number',
}

export const AGENT_MODE_LABELS: Record<TenantPage['agent_mode'], string> = {
  OFF: 'Off',
  ALWAYS: 'Always answers',
  OUTSIDE_HOURS: 'Outside opening hours',
}

// What needs a person's eye, the worst first
export function healthFlags({ suspended_at, connection, failed_sends, lock }: TenantRow): string[] {
  const noCard = connection?.status === 'ACTIVE' && !connection.payment_method_ready
  return [
    suspended_at && 'Suspended',
    lock === 'PLAN_LAPSED' && 'Read-only: plan lapsed',
    lock === 'CARD_NEEDED' && 'Read-only: no payment method at Meta',
    connection?.status === 'DISCONNECTED' && 'Number disconnected',
    connection?.status === 'CONNECTING' && 'Connection stuck',
    noCard && lock !== 'CARD_NEEDED' && 'No payment method at Meta',
    failed_sends > 0 && `${failed_sends} failed ${failed_sends === 1 ? 'send' : 'sends'}`,
  ].filter((flag): flag is string => Boolean(flag))
}

export interface TenantFilters {
  q?: string // part of the name
  type?: BusinessType
  connection?: ConnectionStatus | 'NONE'
  show?: (typeof SHOW_VALUES)[number]
}

const SHOW_VALUES = ['attention', 'suspended'] as const

// Every business comes in one answer, so they're filtered here
export function filterTenants(rows: TenantRow[], { q, type, connection, show }: TenantFilters) {
  const text = q?.trim().toLocaleLowerCase()
  return rows.filter(
    (row) =>
      (!text || row.name.toLocaleLowerCase().includes(text)) &&
      (!type || row.business_type === type) &&
      (!connection || (row.connection?.status ?? 'NONE') === connection) &&
      (show !== 'suspended' || row.suspended_at !== null) &&
      (show !== 'attention' || healthFlags(row).length > 0),
  )
}

const FILTERS = ['q', 'type', 'connection', 'show'] as const

// The filters live in the address, so a reload or a link keeps them. A value nobody offers is dropped
export function parseFilters(search: URLSearchParams): TenantFilters {
  const one = <Value extends string>(name: string, offered: readonly Value[]) =>
    offered.find((value) => value === search.get(name))
  return {
    q: search.get('q') ?? undefined,
    type: one('type', BUSINESS_TYPES.map(({ value }) => value)),
    connection: one('connection', Object.keys(CONNECTION_LABELS) as (keyof typeof CONNECTION_LABELS)[]),
    show: one('show', SHOW_VALUES),
  }
}

export function filtersToSearch(filters: TenantFilters) {
  const search = new URLSearchParams(FILTERS.flatMap((name) => (filters[name] ? [[name, filters[name]]] : [])))
  return search.size > 0 ? `?${search}` : ''
}
