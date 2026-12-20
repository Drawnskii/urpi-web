import { describe, expect, it } from 'vitest'

import {
  alertTurn,
  badgeText,
  checkQuietHours,
  endsNextDay,
  findTest,
  newUrgent,
  notificationLabel,
  notificationTarget,
  tabTitle,
  timeOptions,
  withChoice,
  type Notification,
  type NotificationSettings,
} from '@/features/notifications/model/notification'
import { notification } from '@tests/fakes/notification'

const settings: NotificationSettings = {
  events: [
    {
      type: 'CHAT_NEEDS_PERSON',
      urgency: 'HIGH',
      channels: { IN_APP: true, WEB_PUSH: true, WHATSAPP: true, EMAIL: true },
      unavailable: {},
    },
    {
      type: 'ORDER_PLACED',
      urgency: 'MEDIUM',
      channels: { IN_APP: true, WEB_PUSH: true, WHATSAPP: false, EMAIL: false },
      unavailable: {},
    },
  ],
  quiet_hours: null,
  timezone: 'America/Guayaquil',
  push_public_key: 'the key',
  alert_cost: { usd_per_message: '0.008', people: 0, sent_last_30_days: 0 },
}

describe('withChoice', () => {
  it('changes only that event on that channel', () => {
    const changed = withChoice(settings, { type: 'ORDER_PLACED', channel: 'IN_APP', enabled: false })

    expect(changed.events.map((event) => event.channels.IN_APP)).toEqual([true, false])
    expect(changed.events.map((event) => event.channels.WEB_PUSH)).toEqual([true, true])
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
  const test = (updatedAt: string, type: Notification['type'] = 'TEST') =>
    notification({ id: updatedAt, type, updated_at: updatedAt })

  it('finds the test once it is as new as the request', () => {
    const arrived = test('2026-11-28T15:00:01.100000Z')

    expect(findTest([test(queuedAt, 'ORDER_PLACED'), arrived], queuedAt)).toBe(arrived)
  })

  it('ignores an earlier test and other events', () => {
    const older = test('2026-11-28T14:59:00.000000Z')

    expect(findTest([older, test('2026-11-28T15:00:02.000000Z', 'ORDER_PLACED')], queuedAt)).toBeUndefined()
  })
})

describe('notificationLabel', () => {
  it('names every event, the test too', () => {
    expect([notificationLabel('ORDER_PLACED'), notificationLabel('TEST')]).toEqual(['New order', 'Test notification'])
    expect(notificationLabel('DAILY_DIGEST')).toBe('Daily summary')
  })
})

describe('notificationTarget', () => {
  it.each(['CHAT_NEEDS_PERSON', 'APPOINTMENT_BOOKED', 'APPOINTMENT_CANCELLED'] as const)(
    '%s opens the chat it happened in, or the inbox once that is gone',
    (type) => {
      expect(notificationTarget({ type, chat_id: 'c1' })).toEqual({ to: '/chats/$chatId', params: { chatId: 'c1' } })
      expect(notificationTarget({ type, chat_id: null })).toEqual({ to: '/chats' })
    },
  )

  it('ORDER_PLACED opens the orders, newest first, from a chat or not', () => {
    const newest = { to: '/orders', search: { sort: 'CREATED', desc: true } }

    expect(notificationTarget({ type: 'ORDER_PLACED', chat_id: 'c1' })).toEqual(newest)
    expect(notificationTarget({ type: 'ORDER_PLACED', chat_id: null })).toEqual(newest)
  })

  it('RECEIPT_RECEIVED opens the payments, where the receipt is confirmed, even from a chat', () => {
    expect(notificationTarget({ type: 'RECEIPT_RECEIVED', chat_id: 'c1' })).toEqual({ to: '/payments' })
  })

  it('ENROLLMENT_CREATED opens the calendar’s enrollments, or the chat it came from', () => {
    expect(notificationTarget({ type: 'ENROLLMENT_CREATED', chat_id: null })).toEqual({
      to: '/calendar',
      search: { tab: 'enrollments' },
    })
    expect(notificationTarget({ type: 'ENROLLMENT_CREATED', chat_id: 'c1' })).toMatchObject({ params: { chatId: 'c1' } })
  })

  it.each([
    ['WAITLIST_OFFER_MADE', '/calendar'],
    ['TEMPLATE_REVIEWED', '/templates'],
    ['WHATSAPP_DISCONNECTED', '/whatsapp'],
    ['PAYMENT_METHOD_MISSING', '/whatsapp'],
    ['TEST', '/notifications'],
  ] as const)('%s opens %s', (type, to) => {
    expect(notificationTarget({ type, chat_id: null })).toEqual({ to })
  })
})

describe('newUrgent', () => {
  const known = notification({ id: 'known' })
  const later = '2026-11-29T15:05:00Z'

  it('takes what arrived and what happened again', () => {
    const arrived = notification({ id: 'arrived' })
    const again = { ...known, updated_at: later }

    expect(newUrgent([known], [arrived, again])).toEqual([arrived, again])
  })

  it('stays quiet about what is already shown, or was only read', () => {
    expect(newUrgent([known], [known])).toEqual([])
    expect(newUrgent([known], [{ ...known, read_at: later }])).toEqual([])
  })

  it.each([
    { urgency: 'MEDIUM' as const },
    { urgency: 'LOW' as const },
    { alerts: false },
    { read_at: later },
  ])('never interrupts for %o', (change) => {
    expect(newUrgent([], [notification(change)])).toEqual([])
  })
})

describe('alertTurn', () => {
  const about = { chat_id: 'c1' }
  const away = { chatId: undefined, isVisible: false, isFocused: false }

  it('has nothing to say in a tab showing that chat, which goes first', () => {
    expect(alertTurn(about, { chatId: 'c1', isVisible: true, isFocused: false })).toEqual({ isSeen: true, delayMs: 0 })
  })

  it('orders the others: focused, on screen, hidden', () => {
    const turns = [
      alertTurn(about, { ...away, isVisible: true, isFocused: true }),
      alertTurn(about, { ...away, isVisible: true }),
      alertTurn(about, away),
    ]

    expect(turns.map((turn) => turn.isSeen)).toEqual([false, false, false])
    expect(turns[0].delayMs).toBeGreaterThan(0)
    expect(turns[0].delayMs).toBeLessThan(turns[1].delayMs)
    expect(turns[1].delayMs).toBeLessThan(turns[2].delayMs)
  })

  it.each([
    { chat: 'c1', tab: { ...away, chatId: 'c1' } }, // open, but the tab is hidden
    { chat: 'c1', tab: { ...away, chatId: 'c2', isVisible: true } },
    { chat: null, tab: { ...away, isVisible: true } },
  ])('is unseen: $chat in $tab', ({ chat, tab }) => {
    expect(alertTurn({ chat_id: chat }, tab).isSeen).toBe(false)
  })
})

describe('the unread count', () => {
  it.each([
    { unread: 0, title: 'Urpi', badge: '0' },
    { unread: 3, title: '(3) Urpi', badge: '3' },
    { unread: 120, title: '(120) Urpi', badge: '99+' },
  ])('$unread', ({ unread, title, badge }) => {
    expect([tabTitle(unread), badgeText(unread)]).toEqual([title, badge])
  })
})
