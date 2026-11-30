import { describe, expect, it } from 'vitest'

import { notificationLabel, notificationTarget, type EventSetting } from '@/features/notifications/model/notification'
import {
  alertCosts,
  blockNotes,
  choiceState,
  codeLink,
  type ChannelBlock,
} from '@/features/notifications/model/whatsapp-alerts'

const event = (isOn: boolean, block?: ChannelBlock): EventSetting => ({
  type: 'ORDER_PLACED',
  urgency: 'MEDIUM',
  channels: { IN_APP: true, WEB_PUSH: true, WHATSAPP: isOn, EMAIL: false },
  unavailable: block ? { WHATSAPP: block } : {},
})

describe('choiceState', () => {
  it('follows the member’s choice when the channel can carry the event', () => {
    expect(choiceState(event(true), 'WHATSAPP')).toMatchObject({ checked: true, isDisabled: false, needsCard: false })
    expect(choiceState(event(false, 'NO_NUMBER'), 'WHATSAPP')).toMatchObject({ checked: false, isDisabled: false })
    expect(choiceState(event(false), 'IN_APP').block).toBeUndefined()
  })

  it('shows off and offers the payment method when that’s what’s missing', () => {
    expect(choiceState(event(true, 'NO_PAYMENT_METHOD'), 'WHATSAPP')).toMatchObject({
      checked: false,
      isDisabled: false,
      needsCard: true,
    })
  })

  it.each(['TEMPLATE_PENDING', 'TEMPLATE_REJECTED', 'BLOCKED_BY_OWNER'] as const)(
    'can only be switched off while %s',
    (block) => {
      expect(choiceState(event(true, block), 'WHATSAPP')).toMatchObject({ checked: true, isDisabled: false })
      expect(choiceState(event(false, block), 'WHATSAPP')).toMatchObject({ checked: false, isDisabled: true })
    },
  )

  it('can’t be switched without a business number', () => {
    expect(choiceState(event(true, 'NOT_CONNECTED'), 'WHATSAPP')).toMatchObject({ checked: false, isDisabled: true })
  })
})

describe('blockNotes', () => {
  it('names each reason once', () => {
    const events = [event(true, 'NO_NUMBER'), event(false, 'NOT_SUPPORTED'), event(true, 'NO_NUMBER'), event(true)]

    expect(blockNotes(events)).toEqual(['NO_NUMBER', 'NOT_SUPPORTED'])
  })
})

describe('codeLink', () => {
  it('opens a chat with the business, the code written', () => {
    expect(codeLink('+593 99 111-1111', 'URPI-123456')).toBe('https://wa.me/593991111111?text=URPI-123456')
  })
})

describe('alertCosts', () => {
  it('counts what was sent in the last 30 days', () => {
    const costs = alertCosts({ usd_per_message: '0.008', people: 6, sent_last_30_days: 150 })

    expect(costs).toMatchObject({ isGuess: false, messages: 150 })
    expect(costs.usd).toBeCloseTo(1.2)
  })

  it('guesses a month for those with a number, one at least, while nothing was sent', () => {
    expect(alertCosts({ usd_per_message: '0.008', people: 6, sent_last_30_days: 0 }).usd).toBeCloseTo(7.2)
    expect(alertCosts({ usd_per_message: '0.008', people: 0, sent_last_30_days: 0 })).toMatchObject({
      isGuess: true,
      people: 1,
      messages: 150,
    })
  })
})

describe('a removed alert number', () => {
  it('is named and leads to the notifications page', () => {
    expect(notificationLabel('ALERT_NUMBER_REMOVED')).toBe('Your WhatsApp alert number was removed')
    expect(notificationTarget({ type: 'ALERT_NUMBER_REMOVED', chat_id: null })).toEqual({ to: '/notifications' })
  })
})
