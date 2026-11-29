import { describe, expect, it } from 'vitest'

import { isToldInApp, parseOpenSearch, pushState, type Push } from '@/features/notifications/model/push'

describe('pushState', () => {
  const device = {
    isSupported: true,
    isIos: false,
    isInstalled: false,
    permission: 'granted' as const,
    isSubscribed: true,
  }

  it.each([
    { change: {}, state: 'on' },
    { change: { isSubscribed: false }, state: 'off' },
    { change: { permission: 'default' as const }, state: 'off' },
    { change: { permission: 'denied' as const }, state: 'denied' },
    { change: { isSupported: false }, state: 'unsupported' },
    // An iPhone's browser has no push until Urpi is on the Home Screen
    { change: { isIos: true, isSupported: false }, state: 'install' },
    { change: { isIos: true, isInstalled: true }, state: 'on' },
    { change: { isIos: true, isInstalled: true, isSupported: false }, state: 'unsupported' },
  ])('$change: $state', ({ change, state }) => {
    expect(pushState({ ...device, ...change })).toBe(state)
  })
})

describe('isToldInApp', () => {
  const push: Push = {
    title: 'A chat needs a person',
    type: 'CHAT_NEEDS_PERSON',
    urgency: 'HIGH',
    tenant_id: 't1',
    entity_id: 'c1',
    chat_id: 'c1',
    notification_id: 'n1',
  }
  const app = { tenantId: 't1', viewedChatId: undefined }

  it.each([
    { said: 'an urgent one in the list, toasted', change: {}, viewed: undefined },
    { said: 'one about the chat on screen', change: { urgency: 'MEDIUM' as const }, viewed: 'c1' },
    { said: 'one not listed about the chat on screen', change: { notification_id: null }, viewed: 'c1' },
  ])('has said $said', ({ change, viewed }) => {
    expect(isToldInApp({ ...push, ...change }, { ...app, viewedChatId: viewed })).toBe(true)
  })

  it.each([
    { missed: 'another business’s', change: { tenant_id: 't2' } },
    { missed: 'one that isn’t urgent', change: { urgency: 'MEDIUM' as const } },
    { missed: 'one switched off in the app', change: { notification_id: null } },
  ])('hasn’t said $missed', ({ change }) => {
    expect(isToldInApp({ ...push, ...change }, app)).toBe(false)
  })

  it('takes no chat on screen for a push without one', () => {
    expect(isToldInApp({ ...push, urgency: 'LOW', chat_id: null }, app)).toBe(false)
  })
})

describe('parseOpenSearch', () => {
  it('keeps what the service worker wrote', () => {
    const search = { type: 'ORDER_PLACED', tenant_id: 't1', chat_id: 'c1', notification_id: 'n1' }

    expect(parseOpenSearch(search)).toEqual(search)
  })

  it('opens the notifications page for anything else', () => {
    expect(parseOpenSearch({ type: 'toString', chat_id: 5 })).toEqual({
      type: 'TEST',
      tenant_id: '',
      chat_id: undefined,
      notification_id: undefined,
    })
  })
})
