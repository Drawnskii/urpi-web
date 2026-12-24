import { BUSINESS_MODULES } from '@/features/tenants'
import { formatCount } from '@/shared/lib'

import type { Plan } from './entitlements'

export interface PlanHighlight {
  name: string
  isIncluded: boolean
}

// What only a plan sold by contact has
export const PLAN_INTEGRATIONS = [
  'Connects to your ERP or CRM',
  'Works with your MCP server',
  'Connects to any other platform',
]

// Its numbers are agreed with each company
const CONTACT_HIGHLIGHTS = ['Everything in the other plans', 'Messages and people you need', ...PLAN_INTEGRATIONS]

// What sets a plan apart from the others, what it lacks too
export function planHighlights({ contact_only, messages_per_month, seats, modules }: Plan): PlanHighlight[] {
  if (contact_only) return CONTACT_HIGHLIGHTS.map((name) => ({ name, isIncluded: true }))

  return [
    { name: `${formatCount(messages_per_month)} agent messages a month`, isIncluded: true },
    { name: `Up to ${seats} people`, isIncluded: true },
    ...BUSINESS_MODULES.map(({ value, label }) => ({ name: label, isIncluded: modules.includes(value) })),
  ]
}
