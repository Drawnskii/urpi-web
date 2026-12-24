import type { BusinessModule } from '@/features/tenants'
import { formatShortDate } from '@/shared/lib'

// Mirrors EntitlementsOut (GET /billing/entitlements): what the plan allows and where the business stands

type SubscriptionStatus = 'PILOT' | 'ACTIVE' | 'PAST_DUE' | 'READ_ONLY' | 'CANCELED'

export const PLAN_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  PILOT: 'Pilot',
  ACTIVE: 'Active',
  PAST_DUE: 'Payment due',
  READ_ONLY: 'Read-only',
  CANCELED: 'Cancelled',
}

interface Plan {
  code: string
  name: string
  price: string // per period, IVA included
  currency: string
  period_months: number
  setup_price: string // the one-time setup service, IVA included
  messages_per_month: number // the plan's; the limits in force are the entitlements'
  seats: number
}

export interface Entitlements {
  status: SubscriptionStatus | null // null: no subscription, so no plan and no limit
  plan: Plan | null // the one it is on, or would start on
  modules: BusinessModule[] // those the plan includes
  messages_per_month: number | null // the agent's; null: no limit
  seats: number | null // people in the business; null: no limit
  pilot_until: string | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  read_only_from: string | null // when it can only read: the end of its grace
  covered_until: string | null // the end of its paid period or pilot, whichever is last
  takes_payment: boolean // whether a checkout would be accepted now
  offers_setup: boolean // whether it may include the one-time setup
}

// Mirrors ChargeOut: one payment asked of Payphone, and what became of it
export interface Charge {
  charge_id: string
  status: 'PENDING' | 'APPROVED' | 'FAILED'
  amount: string // IVA included
  currency: string
  paid_at: string | null
  period_end: string | null // when what it paid ends
  created_at: string
}

// The backend reminds the owner this long before the end, and takes the next payment from then
const ENDS_SOON_MS = 5 * 86_400_000

export function isReadOnly({ status }: Pick<Entitlements, 'status'>) {
  return status === 'READ_ONLY' || status === 'CANCELED'
}

// What the whole app says about the plan above every page: null while nothing needs doing
export function billingNotice(entitlements: Entitlements, now = new Date()) {
  const { status, covered_until, read_only_from, cancel_at_period_end } = entitlements
  if (isReadOnly(entitlements)) {
    return { urgent: true, text: 'Your plan has lapsed: you can read, but nothing is saved or sent.' }
  }
  if (status === 'PAST_DUE' && read_only_from) {
    return {
      urgent: true,
      text: `Your plan’s payment is due. Pay before ${formatShortDate(read_only_from, now)}, or the account becomes read-only.`,
    }
  }
  const endsSoon = covered_until !== null && new Date(covered_until).getTime() - now.getTime() <= ENDS_SOON_MS
  if ((status === 'ACTIVE' || status === 'PILOT') && covered_until && endsSoon) {
    const what = status === 'PILOT' ? 'pilot' : 'plan'
    const ends = `Your ${what} ends ${formatShortDate(covered_until, now)}.`
    return { urgent: false, text: cancel_at_period_end ? `${ends} It won’t renew.` : ends }
  }
  return null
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
