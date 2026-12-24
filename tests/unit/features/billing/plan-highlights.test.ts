import { expect, it } from 'vitest'

import type { Plan } from '@/features/billing'
import { planHighlights } from '@/features/billing/model/plan-highlights'

const BASIC: Plan = {
  code: 'launch',
  name: 'Urpi',
  price: '20.00',
  currency: 'USD',
  period_months: 1,
  setup_price: '10.00',
  messages_per_month: 1000,
  seats: 5,
  modules: ['APPOINTMENTS', 'ORDERS'],
  requires_meta_card: false,
  featured: false,
  contact_only: false,
  coming_soon: false,
}

it('lists the modules a plan has and the ones it lacks', () => {
  const missing = planHighlights(BASIC).filter(({ isIncluded }) => !isIncluded)

  expect(missing.map(({ name }) => name)).toEqual(['Classes and courses', 'CRM'])
})
