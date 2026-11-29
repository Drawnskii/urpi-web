import { http } from '@/shared/api'

import type { NotificationChoice, NotificationFeed, NotificationSettings, QuietHours } from '../model/notification'

// All are the signed-in member's own: the server takes who from the session
export const notificationApi = {
  settings: () => http<NotificationSettings>('/notification-settings'),

  // 204. 422 InvalidNotificationSettingsError (an event this member can't get)
  changeChoice: (choice: NotificationChoice) =>
    http<void>('/notification-settings/choices', { method: 'PUT', body: choice }),

  // 204. null removes them. 422 InvalidNotificationSettingsError
  changeQuietHours: (quietHours: QuietHours | null) =>
    http<void>('/notification-settings/quiet-hours', { method: 'PUT', body: { quiet_hours: quietHours } }),

  // 202: queued, for the notifier worker
  sendTest: () => http<{ queued_at: string }>('/notifications/test', { method: 'POST' }),

  // The newest, and how many are unread
  feed: () => http<NotificationFeed>('/notifications'),

  // 204. One already read changes nothing
  markRead: (notificationId: string) => http<void>(`/notifications/${notificationId}/read`, { method: 'POST' }),

  // 204
  markAllRead: () => http<void>('/notifications/read-all', { method: 'POST' }),

  // The user's browsers, for all their businesses.
  // 204. 422 InvalidPushSubscriptionError. Adding one again updates its keys
  addPushSubscription: (subscription: PushSubscriptionJSON) =>
    http<void>('/push-subscriptions', { method: 'PUT', body: subscription }),

  // 204, whether the user had it or not
  removePushSubscription: (endpoint: string) =>
    http<void>('/push-subscriptions', { method: 'DELETE', body: { endpoint } }),
}
