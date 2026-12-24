import { PLAN_INTEGRATIONS, type Plan } from '@/features/billing'
import { BUSINESS_MODULES, type BusinessModule } from '@/features/tenants'
import { formatCount, formatPrice } from '@/shared/lib'

export interface PlanFeature {
  name: string
  /** What a plan has of it: how much, or whether it is there */
  of: (plan: Plan) => string | boolean
}

const inModule = (module: BusinessModule, name: string): PlanFeature => ({
  name,
  of: (plan) => plan.modules.includes(module),
})

// What the CRM module turns on, said one by one: "CRM" alone hides what the plan adds
const CRM_FEATURES = [
  'Deals board',
  'Agent opens leads from chats',
  'Agent updates and moves leads',
  'Orders and bookings win the deal',
  'Notes and history on each deal',
  'Alerts when a lead is lost',
  'Lead numbers on your dashboard',
]

// A plan sold by contact has its numbers agreed with each company
const agreed = (name: string, of: (plan: Plan) => string): PlanFeature => ({
  name,
  of: (plan) => (plan.contact_only ? 'Custom' : of(plan)),
})

/** The comparison's rows, those every plan has included */
export const PLAN_FEATURES: PlanFeature[] = [
  agreed('Agent messages a month', (plan) => formatCount(plan.messages_per_month)),
  agreed('People on your team', (plan) => String(plan.seats)),
  ...BUSINESS_MODULES.filter(({ value }) => value !== 'CRM').map(({ value, label }) => inModule(value, label)),
  { name: 'Unlimited replies by your team', of: () => true },
  { name: 'Hands chats to your team', of: () => true },
  { name: 'Cancel anytime', of: () => true },
  ...CRM_FEATURES.map((name) => inModule('CRM', name)),
  ...PLAN_INTEGRATIONS.map((name) => ({ name, of: (plan: Plan) => plan.contact_only })),
  { name: 'Payment method at Meta', of: (plan) => (plan.requires_meta_card ? 'Required' : 'Optional') },
  agreed('One-time setup, if you want it', (plan) => formatPrice(plan.setup_price, plan.currency)),
]
