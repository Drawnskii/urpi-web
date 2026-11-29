// What Urpi tells a member about, and their choices about it

// Mirrors NoticeType (app/core/domain/notices.py). TEST is asked for, never chosen
export type NoticeType =
  | 'CHAT_NEEDS_PERSON'
  | 'ORDER_PLACED'
  | 'APPOINTMENT_BOOKED'
  | 'APPOINTMENT_CANCELLED'
  | 'TEMPLATE_REVIEWED'
  | 'WHATSAPP_DISCONNECTED'
  | 'PAYMENT_METHOD_MISSING'
  | 'TEST'

export type ChoosableNoticeType = Exclude<NoticeType, 'TEST'>

export type NotificationChannel = 'IN_APP'

export type Urgency = 'HIGH' | 'MEDIUM' | 'LOW'

// Mirrors EventSettingOut (app/modules/notification/api/schemas.py)
export interface EventSetting {
  type: ChoosableNoticeType
  urgency: Urgency
  channels: Record<NotificationChannel, boolean>
}

// Mirrors QuietHoursSchema: "22:00". An end before the start crosses midnight
export interface QuietHours {
  start: string
  end: string
}

// Mirrors NotificationSettingsOut
export interface NotificationSettings {
  events: EventSetting[] // only those this member can get
  quiet_hours: QuietHours | null
  timezone: string // the one quiet hours follow
}

// Mirrors NotificationChoiceIn
export interface NotificationChoice {
  type: ChoosableNoticeType
  channel: NotificationChannel
  enabled: boolean
}

// Mirrors NotificationOut
export interface Notification {
  id: string
  type: NoticeType
  entity_id: string
  alerts: boolean
  read_at: string | null
  created_at: string
  updated_at: string // the last time it happened
}

export const CHANNEL_LABELS: Record<NotificationChannel, string> = { IN_APP: 'In the app' }

export const EVENT_INFO: Record<ChoosableNoticeType, { label: string; hint: string }> = {
  CHAT_NEEDS_PERSON: {
    label: 'A chat needs a person',
    hint: 'Urpi handed a chat to your team, or couldn’t answer it.',
  },
  ORDER_PLACED: { label: 'New order', hint: 'A client placed an order.' },
  APPOINTMENT_BOOKED: { label: 'New appointment', hint: 'A client booked an appointment.' },
  APPOINTMENT_CANCELLED: { label: 'Appointment cancelled', hint: 'By the client or a teammate.' },
  TEMPLATE_REVIEWED: {
    label: 'Template approved or rejected',
    hint: 'WhatsApp finished reviewing a message template.',
  },
  WHATSAPP_DISCONNECTED: {
    label: 'WhatsApp number disconnected',
    hint: 'Meta ended Urpi’s access to your number.',
  },
  PAYMENT_METHOD_MISSING: {
    label: 'Payment method missing',
    hint: 'Meta has no payment method for your number, so templates stop.',
  },
}

// The settings with one choice changed
export function withChoice(settings: NotificationSettings, choice: NotificationChoice): NotificationSettings {
  return {
    ...settings,
    events: settings.events.map((event) =>
      event.type === choice.type
        ? { ...event, channels: { ...event.channels, [choice.channel]: choice.enabled } }
        : event,
    ),
  }
}

// "00:00", "00:30" … "23:30"
const HALF_HOURS = Array.from(
  { length: 48 },
  (_, index) => `${String(Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`,
)

// The times a quiet hours list offers: every half hour, and the chosen one when it's between two
export function timeOptions(chosen: string) {
  return HALF_HOURS.includes(chosen) ? HALF_HOURS : [...HALF_HOURS, chosen].sort()
}

// An end earlier than the start is the next day's: 22:00 to 07:00 is a night
export function endsNextDay({ start, end }: QuietHours) {
  return end < start
}

// What's wrong with quiet hours before saving them, if anything
export function checkQuietHours({ start, end }: QuietHours) {
  return start === end ? 'Start and end at different times.' : undefined
}

// The test asked for at queuedAt, once it's in the list. An older test's notification is updated, not
// added, so its updated_at tells
export function findTest(notifications: Notification[], queuedAt: string) {
  const asked = Date.parse(queuedAt)
  return notifications.find((item) => item.type === 'TEST' && Date.parse(item.updated_at) >= asked)
}
