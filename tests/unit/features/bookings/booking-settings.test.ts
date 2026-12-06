import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bookingApi } from '@/features/bookings/api/booking-api'
import {
  choiceText,
  choiceValue,
  DEFAULT_BOOKING_SETTINGS,
  settingChoices,
} from '@/features/bookings/model/booking-settings'
import { configureHttp } from '@/shared/api/http-client'

describe('the choices of a setting', () => {
  const labels = (setting: Parameters<typeof settingChoices>[0], current: number | null) =>
    settingChoices(setting, current).map((choice) => choice.label)

  it('says each in words, with what zero means for it', () => {
    expect(labels('confirmation_deadline_minutes', 60).slice(0, 4)).toEqual([
      'At the start',
      '30 minutes before',
      '1 hour before',
      '2 hours before',
    ])
    expect(labels('buffer_minutes', 0)[0]).toBe('None')
    expect(labels('client_cancel_notice_minutes', 0).slice(0, 2)).toEqual(['Any time', '2 hours before'])
    expect(labels('order_lead_minutes', 0).slice(-3)).toEqual(['2 days', '3 days', '7 days'])
    expect(labels('slot_step_minutes', 30)).toEqual(['10 minutes', '15 minutes', '20 minutes', '30 minutes', '1 hour'])
  })

  it('offers no limit last for how far ahead, and reads null as it', () => {
    const choices = settingChoices('max_advance_days', null)

    expect(choices.at(-1)).toEqual({ value: 'none', label: 'No limit' })
    expect(choices[0].label).toBe('7 days ahead')
    expect([choiceText(null), choiceValue('none'), choiceValue('30')]).toEqual(['none', null, 30])
  })

  it('puts the business’s own value in its place when it is not one of the usual', () => {
    expect(settingChoices('confirmation_deadline_minutes', 90).map((choice) => choice.value)).toEqual([
      '0', '30', '60', '90', '120', '180', '360', '720', '1440',
    ])
    expect(labels('confirmation_deadline_minutes', 90)).toContain('1 hour 30 minutes before')
    expect(labels('max_advance_days', 45)).toEqual(expect.arrayContaining(['45 days ahead']))
  })
})

describe('the booking settings api', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({}), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads them, and replaces them whole', async () => {
    const settings = { ...DEFAULT_BOOKING_SETTINGS, several_appointments_per_day: true, max_advance_days: 30 }

    await bookingApi.getSettings()
    await bookingApi.changeSettings(settings)

    const [read, write] = fetchMock.mock.calls
    expect(String(read[0])).toMatch(/\/bookings\/settings$/)
    expect([String(write[0]).replace(/^.*\/bookings/, '/bookings'), write[1]?.method, write[1]?.body]).toEqual([
      '/bookings/settings',
      'PUT',
      JSON.stringify(settings),
    ])
  })
})
