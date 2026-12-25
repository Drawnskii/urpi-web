import { t } from '@/shared/i18n'

// Mirrors app/modules/support/api/schemas.py: Urpi's staff inside a business, seen by them (the banner) and by
// its owner (Security)

export type SupportMode = 'VIEW' | 'ACT'

export type SupportStatus = 'WAITING' | 'ACTIVE' | 'ENDED' | 'EXPIRED'

// Mirrors SupportSessionOut
export interface SupportSession {
  id: string
  tenant_id: string
  staff_name: string
  reason: string
  act_reason: string | null // why it may write, once it could
  mode: SupportMode
  status: SupportStatus
  created_at: string
  expires_at: string | null // null: still waiting for the owner
  max_expires_at: string | null
  ended_at: string | null
}

// One row a write touched. before is null for what was created, after for what was removed
export interface SupportChange {
  entity: string // the table
  op: 'created' | 'changed' | 'removed'
  id: string | null
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
}

export type SupportAction = 'STARTED' | 'APPROVED' | 'ENTERED' | 'ACT_ON' | 'VIEW_ON' | 'EXTENDED' | 'CHANGED' | 'ENDED'

// Mirrors SupportLogEntryOut
export interface SupportLogEntry {
  created_at: string
  action: SupportAction
  detail: { reason?: string; request?: string; changes?: SupportChange[]; more?: number } | null
}

// Mirrors SecurityOut
export interface Security {
  support_access_allowed: boolean
  sessions: (SupportSession & { entries: SupportLogEntry[] })[] // the newest first
}

export const SUPPORT_REASON_MAX_LENGTH = 500

export const MODE_LABELS: Record<SupportMode, string> = { VIEW: t('View only'), ACT: t('Can make changes') }

export const STATUS_LABELS: Record<SupportStatus, string> = {
  WAITING: t('Waiting for your approval'),
  ACTIVE: t('Running'),
  ENDED: t('Ended'),
  EXPIRED: t('Time ran out'),
}

const ACTION_LABELS: Record<Exclude<SupportAction, 'CHANGED'>, string> = {
  STARTED: t('Asked to enter'),
  APPROVED: t('You let them in'),
  ENTERED: t('Entered'),
  ACT_ON: t('Could make changes'),
  VIEW_ON: t('Back to view only'),
  EXTENDED: t('Took more time'),
  ENDED: t('Ended'),
}

// "change_catalog_item" and "catalog_items", as words
function words(name: string) {
  const text = name.replaceAll('_', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function entryLabel({ action, detail }: SupportLogEntry) {
  if (action === 'CHANGED') return words(detail?.request ?? 'change')
  return detail?.reason ? `${ACTION_LABELS[action]}: ${detail.reason}` : ACTION_LABELS[action]
}

function valueText(value: unknown) {
  if (value === null || value === undefined || value === '') return '—'
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

// Ids tell the owner nothing: the log keeps them, the screen leaves them out
const isId = (field: string) => field === 'id' || field.endsWith('_id')

// A row's change in lines: each field that differs, or the plain values a new or removed row held
export function changeLines({ entity, op, before, after }: SupportChange) {
  const title = `${words(entity)} ${op}`
  if (op === 'changed' && before && after) {
    const fields = Object.keys(after).filter(
      (field) => !isId(field) && valueText(before[field]) !== valueText(after[field]),
    )
    return [title, ...fields.map((field) => `${words(field)}: ${valueText(before[field])} → ${valueText(after[field])}`)]
  }
  const held = Object.entries(after ?? before ?? {}).filter(
    ([field, value]) => !isId(field) && value !== null && value !== '' && typeof value !== 'object',
  )
  return [title, ...held.map(([field, value]) => `${words(field)}: ${valueText(value)}`)]
}

// Whole minutes left, never under 0: the banner's countdown
export function minutesLeft(expiresAt: string, now: number) {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 60_000))
}

// The ticket in "#ticket=…", which the admin app's link carries. A fragment: no server is ever sent it
export function ticketOf(hash: string) {
  return new URLSearchParams(hash.replace(/^#/, '')).get('ticket')
}
