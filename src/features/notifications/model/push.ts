// Web Push as the app sees it: pushes, what this browser can do with them, and what a tap opens

import { isNoticeType, type NoticeType, type Urgency } from './notification'

// A push as the server sends it (app/modules/notification/infrastructure/gateways/web_push.py)
export interface Push {
  title: string
  type: NoticeType
  urgency: Urgency
  tenant_id: string
  entity_id: string
  chat_id: string | null
  notification_id: string | null // null: not in the member's list
}

// What the service worker (public/sw.js) asks an open window. It answers on the message's port
export type WorkerMessage = { type: 'urpi-push'; push: Push } | { type: 'urpi-open'; url: string }

// install: an iPhone or iPad, where only an app on the Home Screen gets pushes
export type PushState = 'unsupported' | 'install' | 'denied' | 'off' | 'on'

export function pushState(device: {
  isSupported: boolean
  isIos: boolean
  isInstalled: boolean
  permission: NotificationPermission | null
  isSubscribed: boolean
}): PushState {
  if (device.isIos && !device.isInstalled) return 'install'
  if (!device.isSupported) return 'unsupported'
  if (device.permission === 'denied') return 'denied'
  return device.permission === 'granted' && device.isSubscribed ? 'on' : 'off'
}

// Whether the app in front has already told its member what a push says: it shows that chat, or it
// toasted it (the urgent ones in their list)
export function isToldInApp(push: Push, app: { tenantId: string | null; viewedChatId: string | undefined }) {
  if (push.tenant_id !== app.tenantId) return false
  const isOnScreen = push.chat_id !== null && push.chat_id === app.viewedChatId
  return isOnScreen || (push.urgency === 'HIGH' && push.notification_id !== null)
}

// /open-notification's search: a tapped push, as the service worker writes it
export interface OpenSearch {
  type: NoticeType
  tenant_id: string
  chat_id?: string
  notification_id?: string
}

export function parseOpenSearch(search: Record<string, unknown>): OpenSearch {
  const text = (value: unknown) => (typeof value === 'string' ? value : undefined)
  return {
    type: isNoticeType(search.type) ? search.type : 'TEST', // an unknown one opens the notifications page
    tenant_id: text(search.tenant_id) ?? '',
    chat_id: text(search.chat_id),
    notification_id: text(search.notification_id),
  }
}
