import { PLAN_INTEGRATIONS, type Plan } from '@/features/billing'
import { BUSINESS_MODULES, type BusinessModule } from '@/features/tenants'
import { t } from '@/shared/i18n'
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
  t('Deals board'),
  t('Agent opens leads from chats'),
  t('Agent updates and moves leads'),
  t('Orders and bookings win the deal'),
  t('Notes and history on each deal'),
  t('Alerts when a lead is lost'),
  t('Lead numbers on your dashboard'),
]

// A plan sold by contact has its numbers agreed with each company
const agreed = (name: string, of: (plan: Plan) => string): PlanFeature => ({
  name,
  of: (plan) => (plan.contact_only ? t('Custom') : of(plan)),
})

/** The comparison's rows, those every plan has included */
export const PLAN_FEATURES: PlanFeature[] = [
  agreed(t('Agent messages a month'), (plan) => formatCount(plan.messages_per_month)),
  agreed(t('People on your team'), (plan) => String(plan.seats)),
  ...BUSINESS_MODULES.filter(({ value }) => value !== 'CRM').map(({ value, label }) => inModule(value, label)),
  { name: t('Unlimited replies by your team'), of: () => true },
  { name: t('Hands chats to your team'), of: () => true },
  { name: t('Cancel anytime'), of: () => true },
  ...CRM_FEATURES.map((name) => inModule('CRM', name)),
  ...PLAN_INTEGRATIONS.map((name) => ({ name, of: (plan: Plan) => plan.contact_only })),
  { name: t('Payment method at Meta'), of: (plan) => (plan.requires_meta_card ? t('Required') : t('Optional')) },
  agreed(t('One-time setup, if you want it'), (plan) => formatPrice(plan.setup_price, plan.currency)),
]
