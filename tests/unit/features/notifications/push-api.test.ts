import { QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { notificationApi } from '@/features/notifications/api/notification-api'
import { notificationQueries } from '@/features/notifications/api/notification-queries'
import { isPushedHere, openPush, syncPush, turnOffPush, turnOnPush } from '@/features/notifications/api/push'
import { getPushOwner, setPushOwner } from '@/features/notifications/model/device-store'
import type { NotificationSettings } from '@/features/notifications/model/notification'
import { getCurrentTenantId, setCurrentTenant, tenantQueries, type UserTenant } from '@/features/tenants'

const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/phone'

// A browser with a service worker; subscribed from the start, or once asked to
function stubBrowser({ isSubscribed = true } = {}) {
  const subscription = {
    endpoint: ENDPOINT,
    toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'key', auth: 'secret' } }),
    unsubscribe: vi.fn(() => {
      current = null
      return Promise.resolve(true)
    }),
  }
  let current: typeof subscription | null = isSubscribed ? subscription : null
  const pushManager = {
    getSubscription: () => Promise.resolve(current),
    subscribe: vi.fn(() => Promise.resolve((current = subscription))),
  }
  const registration = { pushManager }
  vi.stubGlobal('navigator', {
    serviceWorker: { ready: Promise.resolve(registration), getRegistration: () => Promise.resolve(registration) },
  })
  return { subscription, pushManager }
}

beforeEach(() => {
  vi.spyOn(notificationApi, 'addPushSubscription').mockResolvedValue()
  vi.spyOn(notificationApi, 'removePushSubscription').mockResolvedValue()
  vi.spyOn(notificationApi, 'markRead').mockResolvedValue()
  setPushOwner(null)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('turnOnPush', () => {
  const options = { publicKey: 'the key', userId: 'u1' }

  it('subscribes with the server’s key and gives the server the subscription', async () => {
    const { pushManager, subscription } = stubBrowser({ isSubscribed: false })

    await turnOnPush({ ...options, permission: Promise.resolve('granted') })

    expect(pushManager.subscribe).toHaveBeenCalledWith({ userVisibleOnly: true, applicationServerKey: 'the key' })
    expect(notificationApi.addPushSubscription).toHaveBeenCalledWith(subscription.toJSON())
    expect(getPushOwner()).toBe('u1')
  })

  it('ends the subscription again when the server can’t take it', async () => {
    const { subscription } = stubBrowser({ isSubscribed: false })
    vi.mocked(notificationApi.addPushSubscription).mockRejectedValue(new Error('offline'))

    await expect(turnOnPush({ ...options, permission: Promise.resolve('granted') })).rejects.toThrow('offline')

    expect(subscription.unsubscribe).toHaveBeenCalledOnce()
    expect(getPushOwner()).toBeNull()
  })

  it.each(['denied', 'default'] as const)('does nothing when the member answers %s', async (permission) => {
    const { pushManager } = stubBrowser({ isSubscribed: false })

    await turnOnPush({ ...options, permission: Promise.resolve(permission) })

    expect(pushManager.subscribe).not.toHaveBeenCalled()
    expect(getPushOwner()).toBeNull()
  })
})

describe('turnOffPush', () => {
  it('ends the subscription on both sides', async () => {
    const { subscription } = stubBrowser()
    setPushOwner('u1')

    await turnOffPush()

    expect(notificationApi.removePushSubscription).toHaveBeenCalledWith(ENDPOINT)
    expect(subscription.unsubscribe).toHaveBeenCalledOnce()
    expect(getPushOwner()).toBeNull()
  })

  it('ends it in the browser when the server can’t be told', async () => {
    const { subscription } = stubBrowser()
    vi.mocked(notificationApi.removePushSubscription).mockRejectedValue(new Error('offline'))

    await turnOffPush()

    expect(subscription.unsubscribe).toHaveBeenCalledOnce()
  })

  it('never fails, with no service worker at all', async () => {
    vi.stubGlobal('navigator', {})

    await expect(turnOffPush()).resolves.toBeUndefined()
  })
})

describe('syncPush', () => {
  it('adds the owner’s subscription again, for the business on screen', async () => {
    const { subscription } = stubBrowser()
    setPushOwner('u1')

    await syncPush('u1')

    expect(notificationApi.addPushSubscription).toHaveBeenCalledWith(subscription.toJSON())
    expect(subscription.unsubscribe).not.toHaveBeenCalled()
  })

  it('ends a subscription someone else left in this browser', async () => {
    const { subscription } = stubBrowser()
    setPushOwner('u1')

    await syncPush('u2')

    expect(subscription.unsubscribe).toHaveBeenCalledOnce()
    expect(notificationApi.addPushSubscription).not.toHaveBeenCalled()
    expect(getPushOwner()).toBeNull()
  })

  it('forgets an owner whose subscription the browser dropped', async () => {
    stubBrowser({ isSubscribed: false })
    setPushOwner('u1')

    await syncPush('u1')

    expect(getPushOwner()).toBeNull()
  })
})

describe('isPushedHere', () => {
  const settings = (isOn: boolean): NotificationSettings => ({
    events: [
      {
        type: 'CHAT_NEEDS_PERSON',
        urgency: 'HIGH',
        channels: { IN_APP: true, WEB_PUSH: isOn, WHATSAPP: false, EMAIL: false },
        unavailable: {},
      },
    ],
    quiet_hours: null,
    timezone: 'UTC',
    push_public_key: 'the key',
    alert_cost: { usd_per_message: '0.008', people: 0, sent_last_30_days: 0 },
  })
  let queryClient: QueryClient

  // The settings as read a moment ago, or at the given time
  const cached = (isOn: boolean, updatedAt?: number) =>
    queryClient.setQueryData(notificationQueries.settings().queryKey, settings(isOn), { updatedAt })
  const asked = () => isPushedHere('CHAT_NEEDS_PERSON', queryClient)

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: false } } })
    vi.spyOn(notificationApi, 'settings').mockResolvedValue(settings(false))
    vi.stubGlobal('Notification', { permission: 'granted' })
    setPushOwner('u1')
  })

  it('follows the member’s choice for the event, and counts one they can’t choose', async () => {
    cached(true)
    await expect(asked()).resolves.toBe(true)

    cached(false)
    await expect(asked()).resolves.toBe(false)
    await expect(isPushedHere('TEST', queryClient)).resolves.toBe(true)
    expect(notificationApi.settings).not.toHaveBeenCalled()
  })

  it('reads stale settings again, as another device may have changed them', async () => {
    cached(true, Date.now() - 61_000)

    await expect(asked()).resolves.toBe(false)
    expect(notificationApi.settings).toHaveBeenCalledOnce()
  })

  it('is false when the settings can’t be read', async () => {
    vi.mocked(notificationApi.settings).mockRejectedValue(new Error('offline'))

    await expect(asked()).resolves.toBe(false)
  })

  it.each([
    ['push is off here', null, 'granted'],
    ['notifications are blocked', 'u1', 'denied'],
  ])('is false without asking when %s', async (_case, owner, permission) => {
    vi.stubGlobal('Notification', { permission })
    setPushOwner(owner)

    await expect(asked()).resolves.toBe(false)
    expect(notificationApi.settings).not.toHaveBeenCalled()
  })
})

describe('openPush', () => {
  const business = (tenantId: string) => ({ tenant_id: tenantId }) as UserTenant
  const queryClient = new QueryClient()
  queryClient.setQueryData(tenantQueries.list().queryKey, [business('t1'), business('t2')])
  const tapped = { type: 'CHAT_NEEDS_PERSON' as const, tenant_id: 't1', chat_id: 'c1', notification_id: 'n1' }

  beforeEach(() => setCurrentTenant('t1'))

  it('marks it read and leads to its chat', async () => {
    await expect(openPush(tapped, queryClient)).resolves.toEqual({ to: '/chats/$chatId', params: { chatId: 'c1' } })
    expect(notificationApi.markRead).toHaveBeenCalledWith('n1')
  })

  it('leads there even when it can’t be marked', async () => {
    vi.mocked(notificationApi.markRead).mockRejectedValue(new Error('offline'))

    await expect(openPush({ ...tapped, chat_id: undefined }, queryClient)).resolves.toEqual({ to: '/chats' })
  })

  it('switches to the member’s other business first, with a reload', async () => {
    const reload = vi.fn()
    vi.stubGlobal('window', { location: { reload } })

    void openPush({ ...tapped, tenant_id: 't2' }, queryClient)
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())

    expect(getCurrentTenantId()).toBe('t2')
    expect(notificationApi.markRead).not.toHaveBeenCalled()
  })

  it('goes to the inbox for a business the user isn’t in', async () => {
    await expect(openPush({ ...tapped, tenant_id: 't9' }, queryClient)).resolves.toEqual({ to: '/chats' })
    expect(getCurrentTenantId()).toBe('t1')
  })
})
