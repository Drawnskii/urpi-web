// What Urpi tells a member about, and their choices about it

import { t } from '@/shared/i18n'

import type { AlertCost, ChannelBlock } from './whatsapp-alerts'

// Mirrors NoticeType (app/core/domain/notices.py). TEST is asked for, never chosen
export type NoticeType =
  | 'CHAT_NEEDS_PERSON'
  | 'ORDER_PLACED'
  | 'APPOINTMENT_BOOKED'
  | 'APPOINTMENT_CANCELLED'
  | 'TEMPLATE_REVIEWED'
  | 'WHATSAPP_DISCONNECTED'
  | 'PAYMENT_METHOD_MISSING'
  | 'ALERT_NUMBER_REMOVED'
  | 'LEAD_LOST_BY_AGENT'
  | 'ENROLLMENT_CREATED'
  | 'WAITLIST_OFFER_MADE'
  | 'RECEIPT_RECEIVED'
  | 'SUPPORT_APPROVAL_NEEDED'
  | 'SUPPORT_ACT_STARTED'
  | 'USAGE_NEAR_LIMIT'
  | 'USAGE_LIMIT_REACHED'
  | 'FREE_TIER_LOW'
  | 'PLAN_ENDING'
  | 'PAYMENT_DUE'
  | 'TEST'
  | 'DAILY_DIGEST' // only chosen: an email, never a notification

// A test is asked for, and a removed alert number is only ever told
export type ChoosableNoticeType = Exclude<NoticeType, 'ALERT_NUMBER_REMOVED' | 'TEST'>

export type NotificationChannel = 'IN_APP' | 'WEB_PUSH' | 'WHATSAPP' | 'EMAIL'

export type Urgency = 'HIGH' | 'MEDIUM' | 'LOW'

// Mirrors EventSettingOut (app/modules/notification/api/schemas.py)
export interface EventSetting {
  type: ChoosableNoticeType
  urgency: Urgency
  channels: Record<NotificationChannel, boolean>
  unavailable: Partial<Record<NotificationChannel, ChannelBlock>> // why a channel can’t carry it to you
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
  push_public_key: string // what a browser subscribes to pushes with
  alert_cost: AlertCost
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
  urgency: Urgency
  entity_id: string
  chat_id: string | null // the chat it happened in, when in one
  chat_name: string | null // its title or the client's name
  alerts: boolean
  read_at: string | null
  created_at: string
  updated_at: string // the last time it happened
}

// Mirrors NotificationFeedOut: GET /notifications and the notifications.changed live event
export interface NotificationFeed {
  items: Notification[] // the newest first
  unread_count: number // of all of them, not only these
}

export const CHANNEL_LABELS: Record<NotificationChannel, string> = {
  IN_APP: t('In the app'),
  WEB_PUSH: t('Push'),
  WHATSAPP: 'WhatsApp',
  EMAIL: t('Email'),
}

export const EVENT_INFO: Record<ChoosableNoticeType, { label: string; hint: string }> = {
  CHAT_NEEDS_PERSON: {
    label: t('A chat needs a person'),
    hint: t('Urpi handed a chat to your team, or couldn’t answer it.'),
  },
  ORDER_PLACED: { label: t('New order'), hint: t('A client placed an order.') },
  APPOINTMENT_BOOKED: { label: t('New appointment'), hint: t('A client booked an appointment.') },
  APPOINTMENT_CANCELLED: { label: t('Appointment cancelled'), hint: t('By the client or a teammate.') },
  ENROLLMENT_CREATED: { label: t('New enrollment'), hint: t('A client enrolled in a plan and waits for its confirmation.') },
  WAITLIST_OFFER_MADE: { label: t('A seat freed for a client in line'), hint: t('A seat is held for the first in line.') },
  RECEIPT_RECEIVED: { label: t('A client sent a payment receipt'), hint: t('A receipt waits for you to confirm or reject it.') },
  TEMPLATE_REVIEWED: {
    label: t('Template approved or rejected'),
    hint: t('WhatsApp finished reviewing a message template.'),
  },
  WHATSAPP_DISCONNECTED: {
    label: t('WhatsApp number disconnected'),
    hint: t('Meta ended Urpi’s access to your number.'),
  },
  LEAD_LOST_BY_AGENT: {
    label: t('Lead lost by the assistant'),
    hint: t('The assistant moved a lead to Lost because the client no longer wants it.'),
  },
  PAYMENT_METHOD_MISSING: {
    label: t('Payment method missing'),
    hint: t('Meta has no payment method for your number, so templates stop. On a plan that needs one, everything stops.'),
  },
  SUPPORT_APPROVAL_NEEDED: {
    label: t('Urpi support asks to enter'),
    hint: t('A support visit waits for your approval, on the Business page.'),
  },
  SUPPORT_ACT_STARTED: {
    label: t('Urpi support can make changes'),
    hint: t('A support visit switched from looking to changing things.'),
  },
  USAGE_NEAR_LIMIT: {
    label: t('The agent is near its monthly limit'),
    hint: t('It used 80% of the plan’s agent messages for the period.'),
  },
  USAGE_LIMIT_REACHED: {
    label: t('The agent paused: monthly limit reached'),
    hint: t('The plan’s agent messages are used: your team answers every chat until the next period.'),
  },
  FREE_TIER_LOW: {
    label: t('WhatsApp’s free messages are running out'),
    hint: t('Without a payment method at Meta, WhatsApp stops delivering at 1,000 messages a month.'),
  },
  PLAN_ENDING: {
    label: t('The plan ends soon'),
    hint: t('Five days and one day before the period or pilot ends, when it isn’t renewed by itself.'),
  },
  PAYMENT_DUE: {
    label: t('The plan’s payment is due'),
    hint: t('The period ended and the next one isn’t paid: you have 7 days before the account becomes read-only.'),
  },
  DAILY_DIGEST: {
    label: t('Daily summary'),
    hint: t('Each morning, the chats still waiting for an answer.'),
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

// An end earlier than the start is the next day's: 22:00 to 07:00 is a night
export function endsNextDay({ start, end }: QuietHours) {
  return end < start
}

// What's wrong with quiet hours before saving them, if anything
export function checkQuietHours({ start, end }: QuietHours) {
  return start === end ? t('Start and end at different times.') : undefined
}

// The test asked for at queuedAt, once it's in the list. An older test's notification is updated, not
// added, so its updated_at tells
export function findTest(notifications: Notification[], queuedAt: string) {
  const asked = Date.parse(queuedAt)
  return notifications.find((item) => item.type === 'TEST' && Date.parse(item.updated_at) >= asked)
}

const UNCHOSEN_LABELS: Record<Exclude<NoticeType, ChoosableNoticeType>, string> = {
  ALERT_NUMBER_REMOVED: t('Your WhatsApp alert number was removed'),
  TEST: t('Test notification'),
}

export function notificationLabel(type: NoticeType) {
  return type === 'ALERT_NUMBER_REMOVED' || type === 'TEST' ? UNCHOSEN_LABELS[type] : EVENT_INFO[type].label
}

// The page about each event that doesn't happen in a chat, or whose chat is gone
const PAGES = {
  CHAT_NEEDS_PERSON: '/chats',
  ORDER_PLACED: '/orders',
  APPOINTMENT_BOOKED: '/chats',
  APPOINTMENT_CANCELLED: '/chats',
  ENROLLMENT_CREATED: '/calendar',
  WAITLIST_OFFER_MADE: '/calendar',
  RECEIPT_RECEIVED: '/payments',
  TEMPLATE_REVIEWED: '/templates',
  WHATSAPP_DISCONNECTED: '/whatsapp',
  PAYMENT_METHOD_MISSING: '/whatsapp',
  LEAD_LOST_BY_AGENT: '/deals',
  SUPPORT_APPROVAL_NEEDED: '/business',
  SUPPORT_ACT_STARTED: '/business',
  USAGE_NEAR_LIMIT: '/agent',
  USAGE_LIMIT_REACHED: '/agent',
  FREE_TIER_LOW: '/agent',
  PLAN_ENDING: '/billing',
  PAYMENT_DUE: '/billing',
  ALERT_NUMBER_REMOVED: '/notifications',
  TEST: '/notifications',
  DAILY_DIGEST: '/chats',
} as const satisfies Record<NoticeType, string>

export function isNoticeType(value: unknown): value is NoticeType {
  return typeof value === 'string' && Object.hasOwn(PAGES, value)
}

// A new order lands on the orders page, newest first: the one that just arrived is at the top, whenever it is due
const NEW_ORDER = { to: '/orders', search: { sort: 'CREATED', desc: true } } as const
// An enrollment made with no chat is in the calendar page's list, newest first
const NEW_ENROLLMENT = { to: '/calendar', search: { tab: 'enrollments' } } as const

// Where opening a notification leads: the orders page for an order (its chat is one click from the order), else the
// chat, else its page. Appointments have a page, but the notification doesn't say which day: they open their chat
export function notificationTarget({ type, chat_id }: Pick<Notification, 'type' | 'chat_id'>) {
  if (type === 'ORDER_PLACED') return NEW_ORDER
  if (type === 'RECEIPT_RECEIVED') return { to: PAGES[type] }       // the receipt is on the payments page, not in the chat
  if (type === 'ENROLLMENT_CREATED' && !chat_id) return NEW_ENROLLMENT
  return chat_id ? ({ to: '/chats/$chatId', params: { chatId: chat_id } } as const) : { to: PAGES[type] }
}

// Those to interrupt the member for: urgent, unread, and new or happened again since previous
export function newUrgent(previous: Notification[], current: Notification[]) {
  const seen = new Map(previous.map((item) => [item.id, item.updated_at]))
  return current.filter(
    (item) => item.urgency === 'HIGH' && item.alerts && item.read_at === null && seen.get(item.id) !== item.updated_at,
  )
}

// What a tab is showing when an alert reaches it
interface TabView {
  chatId: string | undefined // the chat on screen
  isVisible: boolean
  isFocused: boolean
}

// How far apart tabs take their turn: enough for an earlier one to have claimed the alert
const TURN_MS = 250

// This tab's turn to claim an alert among the member's open tabs: one showing that chat first (it
// has nothing to say), then the focused one, any on screen, a hidden one
export function alertTurn({ chat_id }: Pick<Notification, 'chat_id'>, tab: TabView) {
  const isSeen = tab.isVisible && chat_id !== null && chat_id === tab.chatId
  const place = isSeen ? 0 : tab.isFocused ? 1 : tab.isVisible ? 2 : 3
  return { isSeen, delayMs: place * TURN_MS }
}

export function badgeText(unread: number) {
  return unread > 99 ? '99+' : String(unread)
}

// "(3) Urpi"
export function tabTitle(unread: number) {
  return unread > 0 ? `(${unread}) Urpi` : t('Urpi')
}
