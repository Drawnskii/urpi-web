import type { Plan } from '@/features/billing'
import { BUSINESS_MODULES } from '@/features/tenants'
import { formatCount, formatPrice } from '@/shared/lib'

export interface PlanFeature {
  name: string
  /** What a plan has of it: how much, or whether it is there */
  of: (plan: Plan) => string | boolean
}

/** The comparison's rows, those every plan has included */
export const PLAN_FEATURES: PlanFeature[] = [
  { name: 'Agent messages a month', of: (plan) => formatCount(plan.messages_per_month) },
  { name: 'People on your team', of: (plan) => String(plan.seats) },
  ...BUSINESS_MODULES.map(({ value, label }) => ({ name: label, of: (plan: Plan) => plan.modules.includes(value) })),
  { name: 'Unlimited replies by your team', of: () => true },
  { name: 'Hands chats to your team', of: () => true },
  { name: 'Cancel anytime', of: () => true },
  { name: 'Payment method at Meta', of: (plan) => (plan.requires_meta_card ? 'Required' : 'Optional') },
  { name: 'One-time setup, if you want it', of: (plan) => formatPrice(plan.setup_price, plan.currency) },
]
