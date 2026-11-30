// Alerts to a member's own WhatsApp, sent from the business's number and billed to the business

import type { ChoosableNoticeType, EventSetting, NotificationChannel } from './notification'

// Mirrors ChannelBlock (app/modules/notification/domain/enums.py): why a member can't get an event
export type ChannelBlock =
  | 'NOT_SUPPORTED'
  | 'NOT_CONNECTED'
  | 'NO_PAYMENT_METHOD'
  | 'TEMPLATE_PENDING'
  | 'TEMPLATE_REJECTED'
  | 'BLOCKED_BY_OWNER'
  | 'NO_NUMBER'

// Mirrors AlertNumberOut: the member's own
export interface AlertNumber {
  phone_number: string | null // null: none confirmed
  code: string | null // waiting to arrive at the business number
  code_expires_at: string | null
  business_phone_number: string | null // null: no number connected
}

// Mirrors AlertCostOut
export interface AlertCost {
  usd_per_message: string // a decimal, as the API writes it
  people: number // members with a confirmed number
  sent_last_30_days: number
}

// Mirrors TeamMemberAlertsOut: the owner's view, without numbers
export interface TeamAlert {
  type: ChoosableNoticeType
  channel: NotificationChannel
  chosen: boolean // the member's own word
  blocked: boolean // the owner's
}

export interface TeamMemberAlerts {
  member_id: string
  alerts: TeamAlert[]
}

// Mirrors TeamAlertIn, with whose it is
export interface TeamAlertChange {
  member_id: string
  type: ChoosableNoticeType
  channel: NotificationChannel
  allowed: boolean
}

export const BLOCK_NOTES: Record<ChannelBlock, string> = {
  NOT_CONNECTED: 'Connect your business’s WhatsApp number to get alerts there.',
  NO_PAYMENT_METHOD:
    'WhatsApp bills your business for alerts, so it needs a payment method at Meta. Switch one on to add it.',
  TEMPLATE_PENDING: 'WhatsApp is still reviewing some alert messages. Their switches work once approved.',
  TEMPLATE_REJECTED: 'WhatsApp didn’t approve some alert messages, so those can’t be sent.',
  BLOCKED_BY_OWNER: 'The owner turned some WhatsApp alerts off for you.',
  NO_NUMBER: 'Confirm your WhatsApp number below, or nothing is sent to it.',
  NOT_SUPPORTED: 'A dash means that channel can’t send that one.',
}

// How an event's switch on a channel stands. What the business can't send shows off; what is on can
// always be switched off; without a payment method, switching on explains how to add one
export function choiceState(event: EventSetting, channel: NotificationChannel) {
  const block = event.unavailable[channel]
  const needsCard = block === 'NO_PAYMENT_METHOD'
  const checked = event.channels[channel] && !needsCard && block !== 'NOT_CONNECTED'
  const isDisabled = block !== undefined && block !== 'NO_NUMBER' && !needsCard && !checked
  return { block, checked, isDisabled, needsCard }
}

// The reasons to explain under the table, each once
export function blockNotes(events: EventSetting[]) {
  const blocks = new Set(events.flatMap((event) => Object.values(event.unavailable)))
  return (Object.keys(BLOCK_NOTES) as ChannelBlock[]).filter((block) => blocks.has(block))
}

// Opens WhatsApp on the member's device with the code ready to send to the business
export function codeLink(businessPhoneNumber: string, code: string) {
  return `https://wa.me/${businessPhoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(code)}`
}

// What a busy month might bring, until there's a real one
const GUESSED_ALERTS_PER_PERSON = 150

// The last 30 days' cost, or a guess while nothing was sent
export function alertCosts({ usd_per_message, people, sent_last_30_days }: AlertCost) {
  const price = Number(usd_per_message)
  const isGuess = sent_last_30_days === 0
  const atLeastOne = Math.max(people, 1) // before anyone confirms, the guess is for one
  const messages = isGuess ? atLeastOne * GUESSED_ALERTS_PER_PERSON : sent_last_30_days
  return { isGuess, messages, usd: messages * price, price, people: atLeastOne }
}

export const usd = (amount: number, digits = 2) => `US$${amount.toFixed(digits)}`
