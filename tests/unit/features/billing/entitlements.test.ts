import { describe, expect, it } from 'vitest'

import { billingNotice, isReadOnly, periodNote, type Entitlements } from '@/features/billing/model/entitlements'

const entitlements = (fields: Partial<Entitlements>): Entitlements => ({
  status: 'ACTIVE',
  plan: null,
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
