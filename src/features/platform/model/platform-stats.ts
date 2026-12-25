// The platform's numbers as Urpi's staff read them (GET /admin/stats/business, /costs and /operations). Days are
// UTC's, the same for every business. Money is a decimal string of US dollars: never a float
import type { BusinessType } from '@/features/tenants'
import { addDays, todayIn } from '@/shared/lib'

// Mirrors CountOut
interface Count {
  key: string
  count: number
}

// Mirrors BusinessStatsOut
export interface BusinessStats {
  first_day: string
  last_day: string
  businesses: number
  suspended: number
  by_connection: Count[] // NONE, CONNECTING, ACTIVE, DISCONNECTED
  by_type: Count[]
  signups: number
  previous_signups: number
  signups_per_day: { day: string; count: number }[]
  onboarding: Count[] // every step of the checklist, in its order
}

// Mirrors CostsOut
export interface TenantCost {
  tenant_id: string
  name: string
  suspended: boolean
  business_type: BusinessType
  plan: string | null // its name; null: none yet, worked out with the reference one
  ai_cost_usd: string
  storage_bytes: number
  storage_cost_usd: string
  margin_usd: string // net price − payment fee − AI − storage
  above_alert: boolean
}

export interface Costs {
  first_day: string
  last_day: string
  reference_plan: {
    price_usd: string
    net_usd: string
    payment_fee_usd: string
    storage_usd_per_gb_month: string
    cost_alert_usd: string
  }
  ai_cost_usd: string
  storage_bytes: number
  above_alert: number
  tenants: TenantCost[] // the dearest first
}

// Mirrors OperationsOut
export interface QueueState {
  name: QueueName
  waiting: number
  oldest_seconds: number | null
  late_after_seconds: number
  late: boolean
  gave_up: number // jobs that kept failing and aren't tried again
}

export interface Operations {
  first_day: string
  last_day: string
  messages_per_day: { day: string; clients: number; agent: number; members: number }[]
  conversations: number
  replied_by_agent: number | null // a share, 0 to 1
  replied_by_members: number | null
  median_first_reply_seconds: number | null
  waiting_for_a_person: number
  failed_sends: number
  failures: { reason: string; code: number | null; count: number }[]
  ai_cost_usd: string
  ai_cost_per_day: { day: string; amount: string }[]
  ai: AIOperation[]
  queues: QueueState[]
  workers: WorkerState[]
  webhook_errors: { provider: WebhookProvider; kind: WebhookErrorKind; count: number }[] // the most frequent first
}

// Mirrors WorkerOut: one per background process, right now
export interface WorkerState {
  name: string
  seconds_since_beat: number | null // null: it never said it runs
  stopped: boolean
}

export type WebhookProvider = 'META' | 'PAYPHONE'

export type WebhookErrorKind = 'SIGNATURE' | 'MALFORMED' | 'FAILED'

export interface AIOperation {
  operation: string
  calls: number
  failed: number
  failure_rate: number | null
  cost_usd: string
  median_latency_ms: number | null
  p95_latency_ms: number | null
}

export type QueueName = 'SEND' | 'TURNS' | 'MEDIA' | 'KNOWLEDGE' | 'NOTICES' | 'ALERTS'

export const QUEUE_LABELS: Record<QueueName, { label: string; help: string }> = {
  SEND: { label: 'Sending', help: 'Messages waiting to be sent to a client’s phone.' },
  TURNS: { label: 'Agent turns', help: 'Clients’ messages waiting for the agent to answer them.' },
  MEDIA: { label: 'Files', help: 'Photos, voice notes and documents clients sent, waiting to be downloaded.' },
  KNOWLEDGE: { label: 'Knowledge', help: 'Documents and texts owners gave, waiting to be read.' },
  NOTICES: { label: 'Notices', help: 'Events waiting to be told to the businesses’ members.' },
  ALERTS: { label: 'WhatsApp alerts', help: 'Alerts due to go to members’ WhatsApp, as nobody reacted.' },
}

// By its module in the API's app/workers; one not named here shows that name
export const WORKER_LABELS: Record<string, string> = {
  send_pending_messages: 'Sending',
  answer_chat_turns: 'Agent turns',
  process_knowledge: 'Knowledge',
  download_incoming_media: 'Files',
  notify_members: 'Notices',
  sync_message_templates: 'Templates',
  check_payment_methods: 'Payment methods',
  renew_subscriptions: 'Renewals',
  issue_invoices: 'Invoices',
  monitor: 'Monitor',
}

export const WEBHOOK_LABELS: Record<WebhookProvider, string> = { META: 'WhatsApp (Meta)', PAYPHONE: 'Payphone' }

export const WEBHOOK_ERROR_LABELS: Record<WebhookErrorKind, string> = {
  SIGNATURE: 'Bad signature',
  MALFORMED: 'Unreadable',
  FAILED: 'Answered with an error',
}

export const AI_OPERATION_LABELS: Record<string, string> = {
  INTENT_CLASSIFICATION: 'Intent classification',
  REPLY_GENERATION: 'Replies',
  MEMORY_SUMMARY: 'Chat memory',
  KNOWLEDGE_EXTRACTION: 'Reading documents',
  EMBEDDING_DOCUMENTS: 'Indexing knowledge',
  EMBEDDING_QUERY: 'Searching knowledge',
  AUDIO_TRANSCRIPTION: 'Voice notes',
  RECEIPT_READING: 'Receipts',
}

// What each number counts, as the backend defines it
export const PLATFORM_DEFINITIONS = {
  businesses: 'Businesses not deleted, as of now. Suspended ones are counted too.',
  signups: 'Businesses created in the days. Compared with as many days right before them.',
  conversations: 'Chats with a client message in the days, in every business.',
  repliedByAgent: 'Of the conversations, the share the agent replied to and no member did.',
  repliedByMembers: 'Of the conversations, the share a member replied to. There is no stored hand-off: a member’s reply stands in for one.',
  firstReply: 'The median time from a conversation’s first client message to the first reply, the agent’s or a member’s.',
  waiting: 'Chats handed off to a person right now, whatever the days.',
  failedSends: 'Messages that failed in the days: Meta refused them or they never left.',
  aiCost: 'What the AI’s paid calls cost in the days, in every business and the owners’ test chats.',
  classification: 'The calls that work out what a client’s message asks for, made in the days to a provider of their own, failed ones too.',
  costMonth: 'This month so far, UTC. AI is the ledger; storage is chat files and uploaded documents, at the bucket’s price.',
  margin: 'Its plan’s net price less the payment fee, the AI and the storage: as if every business paid, pilots too.',
} as const

// The days a page's numbers cover, ending today in UTC
export const PLATFORM_PERIODS = [
  { value: '7d', label: '7 days', days: 7 },
  { value: '30d', label: '30 days', days: 30 },
  { value: '90d', label: '90 days', days: 90 },
] as const

export type PlatformPeriod = (typeof PLATFORM_PERIODS)[number]['value']

export interface PlatformRange {
  from: string
  to: string
}

export function platformRange(period: PlatformPeriod, today = todayIn('UTC')): PlatformRange {
  const { days } = PLATFORM_PERIODS.find(({ value }) => value === period)!
  return { from: addDays(today, -(days - 1)), to: today }
}

// "1.5 GB", "320 KB", "0 B": decimal units, as the bucket bills them
export function formatBytes(bytes: number) {
  if (bytes < 1_000) return `${bytes} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes
  let unit = -1
  while (value >= 1_000 && unit < units.length - 1) {
    value /= 1_000
    unit += 1
  }
  return `${value >= 100 ? Math.round(value) : Math.round(value * 10) / 10} ${units[unit]}`
}

// "RATE_LIMITED" as "Rate limited"
export function failureLabel(reason: string) {
  const words = reason.toLowerCase().replaceAll('_', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

// "1,200 ms", "2.4 s": what a call took
export function formatLatency(ms: number | null) {
  if (ms === null) return '—'
  return ms < 1_000 ? `${ms} ms` : `${Math.round(ms / 100) / 10} s`
}
