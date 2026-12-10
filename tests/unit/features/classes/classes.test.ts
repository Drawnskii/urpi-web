import { describe, expect, it } from 'vitest'

import {
  amountDue,
  clientLabel,
  periodLabel,
  planRules,
  seatsLabel,
  seatsTone,
  slotTimeLabel,
  timeLabel,
  weekdayLabel,
  type Enrollment,
  type Plan,
} from '@/features/classes/model/classes'

function plan(extra: Partial<Plan> = {}): Plan {
  return {
    id: 'p1',
    name: '2 días',
    description: null,
    kind: 'FIXED_SLOTS',
    period: 'MONTH',
    period_days: null,
    price: '45.00',
    currency: 'USD',
    materials_fee: null,
    deposit: null,
    total: '45.00',
    slots_per_week: 2,
    classes_per_period: null,
    hours_per_period: null,
    max_hours_per_day: null,
    class_type_ids: [],
    is_active: true,
    ...extra,
  }
}

describe('how a class and its seats are told', () => {
  it('says the times without the seconds', () => {
    expect(timeLabel('19:00:00')).toBe('19:00')
    expect(slotTimeLabel({ start: '19:00:00', end: '20:30:00' })).toBe('19:00–20:30')
  })

  it('names the weekdays from Monday as 1', () => {
    expect([weekdayLabel(1), weekdayLabel(7), weekdayLabel(9)]).toEqual(['Monday', 'Sunday', ''])
  })

  it('counts the seats taken out of those it has', () => {
    expect(seatsLabel(14, 20)).toBe('14 / 20')
  })

  it.each([
    [0, 'open'],
    [14, 'open'],
    [15, 'filling'],
    [19, 'filling'],
    [20, 'full'],
    [25, 'full'],
  ])('colors %i of 20 seats as %s', (taken, tone) => {
    expect(seatsTone(taken, 20)).toBe(tone)
  })
})

describe('what a plan allows', () => {
  it('says how many weekly classes a fixed plan lets the client pick', () => {
    expect(planRules(plan())).toBe('Up to 2 weekly classes, each held for the whole period')
    expect(planRules(plan({ slots_per_week: 1 }))).toBe('Up to 1 weekly class, each held for the whole period')
  })

  it('says the limits of a flexible plan, and of a day', () => {
    const pack = plan({
      kind: 'FLEXIBLE',
      slots_per_week: null,
      hours_per_period: '10.00',
      max_hours_per_day: '1.50',
    })

    expect(planRules(pack)).toBe('10 hours in all, at most 1.5 hours a day')
    expect(planRules(plan({ kind: 'FLEXIBLE', slots_per_week: 2 }))).toBe('2 classes a week')
    expect(planRules(plan({ kind: 'FLEXIBLE', slots_per_week: null, classes_per_period: 8 }))).toBe('8 classes in all')
  })

  it('names the period a payment covers', () => {
    const labels = [
      periodLabel(plan()),
      periodLabel(plan({ period: 'WEEK' })),
      periodLabel(plan({ period: 'DAYS', period_days: 30 })),
    ]

    expect(labels).toEqual(['a month', 'a week', '30 days'])
  })
})

describe('who an enrollment is for, and what is owed', () => {
  it('prefers the name, then the number', () => {
    expect(clientLabel({ client_name: 'Ana', client_phone_number: '+593999' })).toBe('Ana')
    expect(clientLabel({ client_name: null, client_phone_number: '+593999' })).toBe('+593999')
    expect(clientLabel({ client_name: null, client_phone_number: null })).toBe('Unknown client')
  })

  it('owes what the total leaves after the payments, and all of it after a refund', () => {
    const owed = (extra: Partial<Enrollment>) =>
      amountDue({ total: '50.00', amount_paid: '20.00', payment_status: 'PARTIAL', ...extra })

    expect(owed({})).toBe(30)
    expect(owed({ amount_paid: '50.00', payment_status: 'PAID' })).toBe(0)
    expect(owed({ payment_status: 'REFUNDED' })).toBe(50)
  })
})
