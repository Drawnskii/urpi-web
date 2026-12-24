import { BUSINESS_MODULES } from '@/features/tenants'
import { formatCount } from '@/shared/lib'

import type { Plan } from './entitlements'

export interface PlanHighlight {
  name: string
  isIncluded: boolean
}

// What sets a plan apart from the others, what it lacks too
export function planHighlights({ messages_per_month, seats, modules }: Plan): PlanHighlight[] {
  return [
    { name: `${formatCount(messages_per_month)} agent messages a month`, isIncluded: true },
    { name: `Up to ${seats} people`, isIncluded: true },
    ...BUSINESS_MODULES.map(({ value, label }) => ({ name: label, isIncluded: modules.includes(value) })),
  ]
}
