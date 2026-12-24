// The plans as Urpi's staff write them (GET and POST /admin/plans, PUT /admin/plans/{code}). Money is a decimal string
import type { Plan } from '@/features/billing'
import type { BusinessModule } from '@/features/tenants'
import { isAmount, normalizeAmount } from '@/shared/lib'

// Mirrors AdminPlanOut
export interface AdminPlan extends Plan {
  ai_budget_usd: string // what a month's AI calls may cost before the agent stops
  on_sale: boolean // an owner can pick it
  businesses: number // on it or paid to be next: then it can only get better
}

export type PlanFields = Pick<
  AdminPlan,
  | 'name'
  | 'price'
  | 'setup_price'
  | 'messages_per_month'
  | 'seats'
  | 'modules'
  | 'ai_budget_usd'
  | 'requires_meta_card'
  | 'featured'
  | 'contact_only'
  | 'coming_soon'
  | 'on_sale'
>

// The form's: numbers as typed
export interface PlanDraft {
  code: string
  name: string
  price: string
  setup_price: string
  messages_per_month: string
  seats: string
  ai_budget_usd: string
  modules: BusinessModule[]
  requires_meta_card: boolean
  featured: boolean
  contact_only: boolean
  coming_soon: boolean
  on_sale: boolean
}

const EMPTY_DRAFT: PlanDraft = {
  code: '',
  name: '',
  price: '',
  setup_price: '0',
  messages_per_month: '',
  seats: '',
  ai_budget_usd: '',
  modules: [],
  requires_meta_card: false,
  featured: false,
  contact_only: false,
  coming_soon: false,
  on_sale: false,
}

export function planDraft(plan?: AdminPlan): PlanDraft {
  if (!plan) return EMPTY_DRAFT
  const { code, name, price, setup_price, modules, ai_budget_usd } = plan
  const { requires_meta_card, featured, contact_only, coming_soon, on_sale } = plan
  const messages_per_month = String(plan.messages_per_month)
  const seats = String(plan.seats)
  return {
    code,
    name,
    price,
    setup_price,
    messages_per_month,
    seats,
    ai_budget_usd,
    modules,
    requires_meta_card,
    featured,
    contact_only,
    coming_soon,
    on_sale,
  }
}

// A copy starts off sale, not featured and paid like any plan, with a code of its own to be given
export const copyDraft = (plan: AdminPlan): PlanDraft => ({
  ...planDraft(plan),
  code: '',
  featured: false,
  contact_only: false,
  coming_soon: false,
  on_sale: false,
})

const PLAN_CODE = /^[a-z0-9][a-z0-9-]{0,39}$/
const isCount = (value: string) => /^\d{1,7}$/.test(value) && Number(value) > 0

// What the draft says, or the first thing wrong with it
export function planFields(draft: PlanDraft): PlanFields | string {
  const price = normalizeAmount(draft.price)
  const setup_price = normalizeAmount(draft.setup_price)
  const ai_budget_usd = normalizeAmount(draft.ai_budget_usd)
  if (!draft.name.trim()) return 'Give it a name.'
  if (!isAmount(price) || !isAmount(setup_price)) return 'A price is an amount, like 20 or 19.99.'
  if (!isCount(draft.messages_per_month) || !isCount(draft.seats)) return 'Messages and people are whole numbers, 1 or more.'
  if (!isAmount(ai_budget_usd) || Number(ai_budget_usd) === 0) return 'The AI budget is an amount above zero.'
  return {
    name: draft.name.trim(),
    price,
    setup_price,
    messages_per_month: Number(draft.messages_per_month),
    seats: Number(draft.seats),
    modules: draft.modules,
    ai_budget_usd,
    requires_meta_card: draft.requires_meta_card,
    featured: draft.featured,
    contact_only: draft.contact_only,
    coming_soon: draft.coming_soon,
    on_sale: draft.on_sale,
  }
}

export const isPlanCode = (code: string) => PLAN_CODE.test(code)

// What a business moved by staff will find: nothing is refused, so it is said before
export function moveWarnings(plan: Plan, people: number, hasCard: boolean) {
  return [
    people > plan.seats &&
      `${people} people, open invitations included, on a plan for ${plan.seats}: nobody is removed, nobody new gets in.`,
    plan.requires_meta_card && !hasCard && 'Meta shows no payment method: it will be read-only until there is one.',
  ].filter((line) => typeof line === 'string')
}
