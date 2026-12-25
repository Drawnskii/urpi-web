import { BUSINESS_MODULES } from '@/features/tenants'
import { t, tn } from '@/shared/i18n'
import { formatCount } from '@/shared/lib'

import type { Plan } from './entitlements'

export interface PlanHighlight {
  name: string
  isIncluded: boolean
}

// What only a plan sold by contact has
export const PLAN_INTEGRATIONS = [
  t('Connects to your ERP or CRM'),
  t('Works with your MCP server'),
  t('Connects to any other platform'),
]

// Its numbers are agreed with each company
const CONTACT_HIGHLIGHTS = [t('Everything in the other plans'), t('Messages and people you need'), ...PLAN_INTEGRATIONS]

// What sets a plan apart from the others, what it lacks too
export function planHighlights({ contact_only, messages_per_month, seats, modules }: Plan): PlanHighlight[] {
  if (contact_only) return CONTACT_HIGHLIGHTS.map((name) => ({ name, isIncluded: true }))

  return [
    { name: t('{count} agent messages a month', { count: formatCount(messages_per_month) }), isIncluded: true },
    { name: t('Up to {people}', { people: tn(seats, '{count} person', '{count} people') }), isIncluded: true },
    ...BUSINESS_MODULES.map(({ value, label }) => ({ name: label, isIncluded: modules.includes(value) })),
  ]
}
