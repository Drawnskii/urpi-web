import type { BusinessModule } from '@/features/tenants'
import { t } from '@/shared/i18n'
import { formatShortDate } from '@/shared/lib'

// Mirrors EntitlementsOut (GET /billing/entitlements): what the plan allows and where the business stands

type SubscriptionStatus = 'PILOT' | 'ACTIVE' | 'PAST_DUE' | 'READ_ONLY' | 'CANCELED'

export const PLAN_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  PILOT: t('Pilot'),
  ACTIVE: t('Active'),
  PAST_DUE: t('Payment due'),
  READ_ONLY: t('Read-only'),
  CANCELED: t('Cancelled'),
}

// Mirrors PlanOut (GET /billing/plans)
export interface Plan {
  code: string
  name: string
  price: string // per period, IVA included
  currency: string
  period_months: number
  setup_price: string // the one-time setup service, IVA included
  messages_per_month: number // the plan's; the limits in force are the entitlements'
  seats: number
  modules: BusinessModule[]
  requires_meta_card: boolean // read-only while Meta shows no payment method
  featured: boolean // shown as the most popular
  contact_only: boolean // sold by talking to Urpi: its price and numbers aren't an offer
  coming_soon: boolean
}

// Why nobody in the business can save anything
export type BusinessLock = 'SUSPENDED' | 'PLAN_LAPSED' | 'CARD_NEEDED'

export interface Entitlements {
  status: SubscriptionStatus | null // null: no subscription, so no plan and no limit
  plan: Plan | null // the one it is on, or would start on
  next_plan: Plan | null // a cheaper one paid ahead, and when it starts
  next_plan_from: string | null
  lock: BusinessLock | null
  requires_meta_card: boolean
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

// Mirrors CheckoutOut: what Payphone's form will ask for
export interface Checkout {
  kind: 'PERIOD' | 'UPGRADE' // UPGRADE: only the difference for the days left of what was paid
  amount: string // IVA included
  currency: string
  pay_url: string
}

// The plan paid furthest, or the first on sale: what a payment asks for when nothing else is chosen
export function renewalPlan({ plan, next_plan }: Pick<Entitlements, 'plan' | 'next_plan'>) {
  return next_plan ?? plan
}

// The plans to choose from: those on sale and the business's own, which it keeps even once off sale
export function choosablePlans(onSale: Plan[], { plan, next_plan, status }: Entitlements) {
  const held = status === null ? [] : [plan, next_plan].filter((each) => each !== null)
  const listed = [...onSale.filter((each) => !held.some((own) => own.code === each.code)), ...held]
  return listed.sort((a, b) => Number(a.contact_only) - Number(b.contact_only) || Number(a.price) - Number(b.price))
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
    return { urgent: true, text: t('Your plan has lapsed: you can read, but nothing is saved or sent.') }
  }
  if (status === 'PAST_DUE' && read_only_from) {
    return {
      urgent: true,
      text: t('Your plan’s payment is due. Pay before {shortDate}, or the account becomes read-only.', { shortDate: formatShortDate(read_only_from, now) }),
    }
  }
  const endsSoon = covered_until !== null && new Date(covered_until).getTime() - now.getTime() <= ENDS_SOON_MS
  if ((status === 'ACTIVE' || status === 'PILOT') && covered_until && endsSoon) {
    const date = { shortDate: formatShortDate(covered_until, now) }
    const ends = status === 'PILOT' ? t('Your pilot ends {shortDate}.', date) : t('Your plan ends {shortDate}.', date)
    return { urgent: false, text: cancel_at_period_end ? t('{ends} It won’t renew.', { ends }) : ends }
  }
  return null
}

// What ends or renews and when, for the line under a meter: null when nothing is ahead (no plan, or what covered it ended)
export function periodNote(entitlements: Entitlements) {
  const { status, current_period_end, pilot_until, cancel_at_period_end } = entitlements
  if (status === 'ACTIVE' && current_period_end) {
    const date = { shortDate: formatShortDate(current_period_end) }
    return cancel_at_period_end ? t('Ends {shortDate}', date) : t('Renews {shortDate}', date)
  }
  if (status === 'PILOT' && pilot_until) return t('Pilot ends {shortDate}', { shortDate: formatShortDate(pilot_until) })
  return null
}
