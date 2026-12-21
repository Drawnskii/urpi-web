import type { BusinessModule } from '@/features/tenants'
import { formatShortDate } from '@/shared/lib'

// Mirrors EntitlementsOut (GET /billing/entitlements): what the plan allows and where the business stands

export type SubscriptionStatus = 'PILOT' | 'ACTIVE' | 'PAST_DUE' | 'READ_ONLY' | 'CANCELED'

export interface Plan {
  code: string
  name: string
  price: string // per period, IVA included
  currency: string
  period_months: number
}

export interface Entitlements {
  status: SubscriptionStatus | null // null: no subscription, so no plan and no limit
  plan: Plan | null
  modules: BusinessModule[] // those the plan includes
  messages_per_month: number | null // the agent's; null: no limit
  seats: number | null // people in the business; null: no limit
  pilot_until: string | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  read_only_from: string | null // when it can only read: the end of its grace
}

// What ends or renews and when, for the line under a meter: null when nothing is ahead (no plan, or what covered it ended)
export function periodNote(entitlements: Entitlements) {
  const { status, current_period_end, pilot_until, cancel_at_period_end } = entitlements
  if (status === 'ACTIVE' && current_period_end) {
    return `${cancel_at_period_end ? 'Ends' : 'Renews'} ${formatShortDate(current_period_end)}`
  }
  if (status === 'PILOT' && pilot_until) return `Pilot ends ${formatShortDate(pilot_until)}`
  return null
}
