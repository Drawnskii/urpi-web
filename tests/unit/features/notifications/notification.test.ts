import { describe, expect, it } from 'vitest'

import {
  checkQuietHours,
  endsNextDay,
  findTest,
  timeOptions,
  withChoice,
  type Notification,
  type NotificationSettings,
} from '@/features/notifications/model/notification'

const settings: NotificationSettings = {
  events: [
    { type: 'CHAT_NEEDS_PERSON', urgency: 'HIGH', channels: { IN_APP: true } },
    { type: 'ORDER_PLACED', urgency: 'MEDIUM', channels: { IN_APP: true } },
  ],
  quiet_hours: null,
  timezone: 'America/Guayaquil',
}

describe('withChoice', () => {
  it('changes only that event on that channel', () => {
    const changed = withChoice(settings, { type: 'ORDER_PLACED', channel: 'IN_APP', enabled: false })

    expect(changed.events.map((event) => event.channels.IN_APP)).toEqual([true, false])
    expect(settings.events[1].channels.IN_APP).toBe(true) // the cached one stays as it was
  })
})

describe('checkQuietHours', () => {
  it('accepts a period, across midnight too', () => {
    expect(checkQuietHours({ start: '22:00', end: '07:00' })).toBeUndefined()
  })

  it('refuses the same start and end', () => {
    expect(checkQuietHours({ start: '08:00', end: '08:00' })).toBeTruthy()
  })
})

describe('endsNextDay', () => {
  it.each([
    { start: '22:00', end: '07:00', next: true },
    { start: '13:00', end: '15:00', next: false },
    { start: '23:30', end: '00:00', next: true },
  ])('$start to $end: $next', ({ start, end, next }) => {
    expect(endsNextDay({ start, end })).toBe(next)
  })
})

describe('timeOptions', () => {
  it('offers every half hour of the day', () => {
    const options = timeOptions('22:00')

    expect(options).toHaveLength(48)
    expect([options[0], options[1], options.at(-1)]).toEqual(['00:00', '00:30', '23:30'])
  })

  it('keeps a chosen time between two, in its place', () => {
    const options = timeOptions('06:45')

    expect(options.slice(options.indexOf('06:45') - 1, options.indexOf('06:45') + 2)).toEqual([
      '06:30',
      '06:45',
      '07:00',
    ])
  })
})

describe('findTest', () => {
  const queuedAt = '2026-11-28T15:00:00.500000Z'
  const test = (updatedAt: string, type: Notification['type'] = 'TEST'): Notification => ({
    id: updatedAt,
    type,
    entity_id: 'member',
    alerts: true,
    read_at: null,
    created_at: updatedAt,
    updated_at: updatedAt,
  })

  it('finds the test once it is as new as the request', () => {
    const arrived = test('2026-11-28T15:00:01.100000Z')

    expect(findTest([test(queuedAt, 'ORDER_PLACED'), arrived], queuedAt)).toBe(arrived)
  })

  it('ignores an earlier test and other events', () => {
    const older = test('2026-11-28T14:59:00.000000Z')

    expect(findTest([older, test('2026-11-28T15:00:02.000000Z', 'ORDER_PLACED')], queuedAt)).toBeUndefined()
  })
})
