import { isApiError } from '@/shared/api'
import { env } from '@/shared/config'

// The backend's sign-in for the admin app (a full page navigation): WorkOS comes back here
export const ADMIN_LOGIN_URL = `${env.apiUrl}/auth/admin/login`

export const CODE_LENGTH = 6
export const AUDIT_PAGE_SIZE = 50

// Mirrors StaffOut: the staff member signed in
export interface Staff {
  email: string
  enrolled: boolean // an authenticator app is set up
  verified_until: string | null // null: the code is needed
}

// Mirrors EnrollmentOut: shown once
export interface Enrollment {
  qr_code: string // a data: image
  secret: string
}

export type AdminAction =
  | 'STAFF_GRANTED'
  | 'STAFF_REVOKED'
  | 'FACTOR_ENROLLED'
  | 'FACTOR_RESET'
  | 'CODE_REFUSED'
  | 'SIGNED_IN'
  | 'SIGNED_OUT'
  | 'TENANT_SUSPENDED'
  | 'TENANT_REACTIVATED'
  | 'TEMPLATES_SET'
  | 'TEMPLATES_SYNCED'
  | 'CONNECTION_RETRIED'
  | 'AGENT_TURNED_OFF'
  | 'SUPPORT_STARTED'
  | 'SUPPORT_ENDED'
  | 'ANNOUNCEMENT_PUBLISHED'
  | 'ANNOUNCEMENT_ENDED'
  | 'FEATURE_SET'
  | 'PILOT_SET'
  | 'INVITATION_RESENT'
  | 'PLAN_CREATED'
  | 'PLAN_CHANGED'
  | 'PLAN_SALE_SET'
  | 'TENANT_PLAN_SET'
  | 'INVOICING_SETUP_CHANGED'
  | 'CERTIFICATE_UPLOADED'
  | 'INVOICING_ENVIRONMENT_SET'
  | 'INVOICE_ISSUED'
  | 'INVOICE_SENT'
  | 'INVOICE_RETRIED'
  | 'INVOICE_DISCARDED'
  | 'INVOICE_ANNULLED'
  | 'BILLING_DETAILS_SET'

export const ACTION_LABELS: Record<AdminAction, string> = {
  STAFF_GRANTED: 'Given access',
  STAFF_REVOKED: 'Access taken away',
  FACTOR_ENROLLED: 'Set up the code',
  FACTOR_RESET: 'Code reset',
  CODE_REFUSED: 'Wrong code',
  SIGNED_IN: 'Signed in',
  SIGNED_OUT: 'Signed out',
  TENANT_SUSPENDED: 'Suspended',
  TENANT_REACTIVATED: 'Reactivated',
  TEMPLATES_SET: 'Set template sending',
  TEMPLATES_SYNCED: 'Re-synced templates',
  CONNECTION_RETRIED: 'Retried the connection',
  AGENT_TURNED_OFF: 'Turned the agent off',
  SUPPORT_STARTED: 'Started a support session',
  SUPPORT_ENDED: 'Ended a support session',
  ANNOUNCEMENT_PUBLISHED: 'Published a notice',
  ANNOUNCEMENT_ENDED: 'Took a notice down',
  FEATURE_SET: 'Switched a feature',
  PILOT_SET: 'Set a pilot',
  INVITATION_RESENT: 'Sent an invitation again',
  PLAN_CREATED: 'Created a plan',
  PLAN_CHANGED: 'Changed a plan',
  PLAN_SALE_SET: 'Put a plan on or off sale',
  TENANT_PLAN_SET: 'Changed a business’s plan',
  INVOICING_SETUP_CHANGED: 'Changed the invoicing setup',
  CERTIFICATE_UPLOADED: 'Uploaded a signing certificate',
  INVOICING_ENVIRONMENT_SET: 'Switched tests or production',
  INVOICE_ISSUED: 'Issued a voucher',
  INVOICE_SENT: 'Emailed a voucher',
  INVOICE_RETRIED: 'Sent a refused voucher again',
  INVOICE_DISCARDED: 'Discarded a refused voucher',
  INVOICE_ANNULLED: 'Marked a voucher annulled',
  BILLING_DETAILS_SET: 'Set a business’s tax data',
}

// Mirrors AuditEntryOut
export interface AuditEntry {
  id: string
  created_at: string
  action: AdminAction
  actor: string // their email, or the server account that ran the script
  tenant_id: string | null
  target_type: string | null
  target_id: string | null
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
}

type AdminScreen = 'loading' | 'sign-in' | 'not-staff' | 'unavailable' | 'set-up' | 'code' | 'in'

// Which screen GET /admin/me asks for. A refusal wins over what an earlier answer said
export function adminScreen(staff: Staff | undefined, error: unknown): AdminScreen {
  if (isApiError(error) && error.isUnauthorized) return 'sign-in'
  if (isApiError(error) && error.code === 'NotPlatformStaffError') return 'not-staff'
  if (!staff) return error ? 'unavailable' : 'loading'
  if (staff.verified_until) return 'in'
  return staff.enrolled ? 'code' : 'set-up'
}

// How long until the admin session ends, to ask again then; false: there is none. Never under 10 s: a
// browser whose clock runs ahead must not ask in a loop
export function msUntilLocked(verifiedUntil: string | null | undefined, now = Date.now()): number | false {
  return verifiedUntil ? Math.max(Date.parse(verifiedUntil) - now, 10_000) : false
}

// "staff: false → true", a line per value that the action changed
export function describeChange(before: AuditEntry['before'], after: AuditEntry['after']): string[] {
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])
  const show = (values: AuditEntry['before'], key: string) => (values && key in values ? JSON.stringify(values[key]) : '—')
  return [...keys].map((key) => `${key}: ${show(before, key)} → ${show(after, key)}`)
}
