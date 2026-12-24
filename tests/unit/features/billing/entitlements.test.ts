import { describe, expect, it } from 'vitest'

import {
  billingNotice,
  choosablePlans,
  isReadOnly,
  periodNote,
  renewalPlan,
  type Entitlements,
  type Plan,
} from '@/features/billing/model/entitlements'

const entitlements = (fields: Partial<Entitlements>): Entitlements => ({
  status: 'ACTIVE',
  plan: null,
  next_plan: null,
  next_plan_from: null,
  lock: null,
  requires_meta_card: false,
  modules: [],
  messages_per_month: 1000,
  seats: 5,
  pilot_until: null,
  current_period_end: null,
  cancel_at_period_end: false,
  read_only_from: null,
  covered_until: null,
  takes_payment: false,
  offers_setup: false,
  ...fields,
})

const plan = (code: string, price: string): Plan => ({
  code,
  name: code,
  price,
  currency: 'USD',
  period_months: 1,
  setup_price: '10.00',
  messages_per_month: 1000,
  seats: 5,
  modules: [],
  requires_meta_card: false,
  featured: false,
  contact_only: false,
  coming_soon: false,
})

describe('the plans to choose from', () => {
  const basic = plan('basic', '20.00')
  const crm = plan('crm', '40.00')
  const old = plan('old', '30.00')

  it('adds to those on sale the one the business holds, cheapest first', () => {
    expect(choosablePlans([basic, crm], entitlements({ plan: old }))).toEqual([basic, old, crm])
    expect(choosablePlans([basic, crm], entitlements({ plan: crm }))).toEqual([basic, crm])
  })

  it('puts one sold by contact last, whatever its price', () => {
    const contact = { ...plan('enterprise', '0.00'), contact_only: true }

    expect(choosablePlans([contact, crm, basic], entitlements({}))).toEqual([basic, crm, contact])
  })

  it('holds nothing without a subscription', () => {
    expect(choosablePlans([crm], entitlements({ status: null, plan: basic }))).toEqual([crm])
  })

  it('renews at the plan paid furthest', () => {
    expect(renewalPlan({ plan: crm, next_plan: basic })).toBe(basic)
    expect(renewalPlan({ plan: crm, next_plan: null })).toBe(crm)
  })
})

describe('what the line under the meter says', () => {
  it('says when a paid period renews, or ends when it doesn’t renew', () => {
    const renewing = entitlements({ current_period_end: '2099-01-04T12:00:00Z' })

    expect(periodNote(renewing)).toMatch(/^Renews /)
    expect(periodNote({ ...renewing, cancel_at_period_end: true })).toMatch(/^Ends /)
  })

  it('says when a pilot ends', () => {
    expect(periodNote(entitlements({ status: 'PILOT', pilot_until: '2099-01-04T12:00:00Z' }))).toMatch(/^Pilot ends /)
  })

  it('says nothing with no plan, or once what covered the business ended', () => {
    expect(periodNote(entitlements({ status: null }))).toBeNull()
    expect(periodNote(entitlements({ status: 'PAST_DUE', current_period_end: '2020-01-04T12:00:00Z' }))).toBeNull()
  })
})

describe('what the app says above every page', () => {
  const now = new Date('2099-01-01T12:00:00Z')
  const notice = (fields: Partial<Entitlements>) => billingNotice(entitlements(fields), now)

  it('warns of a lapsed plan and of a payment due', () => {
    expect(notice({ status: 'READ_ONLY' })).toMatchObject({ urgent: true })
    expect(notice({ status: 'CANCELED' })?.text).toMatch(/lapsed/)
    expect(notice({ status: 'PAST_DUE', read_only_from: '2099-01-05T12:00:00Z' })?.text).toMatch(/due/)
  })

  it('says a pilot or a plan ends from 5 days before, and whether it renews', () => {
    const covered_until = '2099-01-05T12:00:00Z'

    expect(notice({ status: 'PILOT', covered_until })).toMatchObject({ urgent: false })
    expect(notice({ status: 'PILOT', covered_until })?.text).toMatch(/pilot ends/)
    expect(notice({ covered_until, cancel_at_period_end: true })?.text).toMatch(/plan ends .*won’t renew/)
  })

  it('says nothing while nothing needs doing', () => {
    expect(notice({ status: null })).toBeNull()
    expect(notice({ covered_until: '2099-02-01T12:00:00Z' })).toBeNull()
    expect(notice({ status: 'PILOT', covered_until: '2099-01-20T12:00:00Z' })).toBeNull()
  })

  it('locks only once the plan lapsed', () => {
    expect(isReadOnly({ status: 'PAST_DUE' })).toBe(false)
    expect(isReadOnly({ status: 'READ_ONLY' })).toBe(true)
  })
})
