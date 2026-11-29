// Turning push on and off in this browser, keeping the server's subscriptions in step with it,
// whether it announces an event, and opening what was tapped

import type { QueryClient } from '@tanstack/react-query'

import { getCurrentTenantId, setCurrentTenant, tenantQueries } from '@/features/tenants'

import { getPushOwner, setPushOwner } from '../model/device-store'
import { notificationTarget, type NoticeType } from '../model/notification'
import type { OpenSearch } from '../model/push'
import { browserSubscription, subscribeBrowser } from '../model/push-device'
import { notificationApi } from './notification-api'
import { notificationKeys, notificationQueries } from './notification-queries'

// permission: asked for in the click itself, as browsers refuse a request made later
export async function turnOnPush(options: {
  permission: Promise<NotificationPermission>
  publicKey: string
  userId: string
}) {
  if ((await options.permission) !== 'granted') return
  const subscription = await subscribeBrowser(options.publicKey)
  // Owned before the server hears: another tab loading meanwhile would end an ownerless one
  setPushOwner(options.userId)
  try {
    await notificationApi.addPushSubscription(subscription.toJSON())
  } catch (error) {
    await turnOffPush()
    throw error
  }
}

// Also on the way out (logging out), so it never fails
export async function turnOffPush() {
  try {
    const subscription = await browserSubscription()
    if (subscription) {
      // The server forgets it now if it can; else at its next push, as the subscription ends anyway
      await notificationApi.removePushSubscription(subscription.endpoint).catch(() => {})
      await subscription.unsubscribe()
    }
  } catch {
    // the browser wouldn't say: nothing left to do
  }
  setPushOwner(null)
}

// On each load: a browser with push on tells the server it's still in use (one unused for longer
// than a session lasts gets no pushes), and one left subscribed by someone else stops
export async function syncPush(userId: string) {
  const subscription = await browserSubscription()
  if (subscription && getPushOwner() === userId) {
    await notificationApi.addPushSubscription(subscription.toJSON())
    return
  }
  await subscription?.unsubscribe()
  setPushOwner(null)
}

// Whether the system's notification announces an event in this browser: push is on and allowed
// here, and the member has it for that event (a test, which they can't choose, always). Settings
// gone stale are read again, as they change on other devices too; unreadable, false: a doubled sound
// beats an urgent event in silence
export async function isPushedHere(type: NoticeType, queryClient: QueryClient) {
  if (getPushOwner() === null || globalThis.Notification?.permission !== 'granted') return false
  try {
    const { events } = await queryClient.fetchQuery(notificationQueries.settings())
    return events.find((event) => event.type === type)?.channels.WEB_PUSH ?? true
  } catch {
    return false
  }
}

// Marks a tapped push read and says where it leads. One from another of the member's businesses
// switches to it first, with a reload as switching does
export async function openPush(search: OpenSearch, queryClient: QueryClient) {
  if (search.tenant_id !== getCurrentTenantId()) {
    const businesses = await queryClient.ensureQueryData(tenantQueries.list())
    if (!businesses.some((business) => business.tenant_id === search.tenant_id)) return { to: '/chats' as const }
    setCurrentTenant(search.tenant_id)
    window.location.reload()
    return new Promise<never>(() => {})
  }
  if (search.notification_id) {
    // Unread is no reason to keep the member from what they tapped
    await notificationApi.markRead(search.notification_id).catch(() => {})
    void queryClient.invalidateQueries({ queryKey: notificationKeys.feed() })
  }
  return notificationTarget({ type: search.type, chat_id: search.chat_id ?? null })
}
