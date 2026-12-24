import { expect, it } from 'vitest'

import type { Plan } from '@/features/billing'
import { PLAN_FEATURES } from '@/features/marketing/model/plan-feature'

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

const featureOf = (plan: Plan, name: string) => PLAN_FEATURES.find((feature) => feature.name === name)?.of(plan)

it('compares plans by their own numbers and terms', () => {
  expect(featureOf(BASIC, 'People on your team')).toBe('5')
  expect(featureOf(BASIC, 'Agent opens leads from chats')).toBe(false)
  expect(featureOf({ ...BASIC, modules: ['CRM'] }, 'Agent opens leads from chats')).toBe(true)
  expect(featureOf({ ...BASIC, requires_meta_card: true }, 'Payment method at Meta')).toBe('Required')
})

it('has the integrations, and no numbers, only for a plan sold by contact', () => {
  const contact = { ...BASIC, contact_only: true }

  expect(featureOf(contact, 'People on your team')).toBe('Custom')
  expect(featureOf(contact, 'Works with your MCP server')).toBe(true)
  expect(featureOf(BASIC, 'Works with your MCP server')).toBe(false)
})
