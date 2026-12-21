import { describe, expect, it } from 'vitest'

import { periodNote, type Entitlements } from '@/features/billing/model/entitlements'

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
