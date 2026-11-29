import { http } from '@/shared/api'

import type { Notification, NotificationChoice, NotificationSettings, QuietHours } from '../model/notification'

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

  // The newest first
  list: () => http<Notification[]>('/notifications'),
}
