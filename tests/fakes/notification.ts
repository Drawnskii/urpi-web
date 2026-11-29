import type { Notification } from '@/features/notifications/model/notification'

// An unread, urgent notification as the API answers it
export function notification(change: Partial<Notification> = {}): Notification {
  return {
    id: 'n1',
    type: 'CHAT_NEEDS_PERSON',
    urgency: 'HIGH',
    entity_id: 'c1',
    chat_id: 'c1',
    chat_name: 'Maria',
    alerts: true,
    read_at: null,
    created_at: '2026-11-29T15:00:00Z',
    updated_at: '2026-11-29T15:00:00Z',
    ...change,
  }
}
