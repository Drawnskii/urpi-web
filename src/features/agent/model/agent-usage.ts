import { t } from '@/shared/i18n'

// Mirrors AgentUsageOut (GET /agent/usage): where the business stands on the messages that bear on its agent

// Messages counted against a limit since a moment
export interface MessageMeter {
  used: number
  limit: number
  left: number
  since: string
}

export interface AgentUsage {
  messages: MessageMeter | null // the plan's agent messages this period; null: no plan yet, so no limit
  free_tier: MessageMeter | null // Meta's free messages this month, the agent's and the team's together; null: no number
  has_card: boolean // a payment method at Meta: past the free messages it bills, it doesn't stop
  paused: boolean // the plan's messages or the month's AI budget are used: the team answers
}

// Why the agent stopped; null: it hasn't. Paused with plan messages left, or with no plan, is the AI budget
export function pausedBy({ paused, messages }: AgentUsage): 'PLAN' | 'BUDGET' | null {
  if (!paused) return null
  return messages?.left === 0 ? 'PLAN' : 'BUDGET'
}

export const BUDGET_PAUSE_NOTICE =
  t('Urpi reached this month’s AI usage limit and stopped answering: your team answers every chat until next month.')

// Copied from the backend (agent domain: NEAR_LIMIT_SHARE, FREE_TIER_WARNING_LEFT)
const NEAR_LIMIT_SHARE = 0.8
const FREE_TIER_WARNING_LEFT = 200

// The bar's fill, 0 to 100
export function meterPercent({ used, limit }: MessageMeter) {
  return Math.min(Math.round((used / limit) * 100), 100)
}

export function isNearLimit({ used, limit }: MessageMeter) {
  return used >= limit * NEAR_LIMIT_SHARE
}

// Meta stops delivering past its free messages, unless the business has a payment method
export function freeTierWarning(usage: AgentUsage): 'RUNNING_OUT' | 'SPENT' | null {
  const meter = usage.free_tier
  if (!meter || usage.has_card) return null
  if (meter.left === 0) return 'SPENT'
  return meter.left <= FREE_TIER_WARNING_LEFT ? 'RUNNING_OUT' : null
}
