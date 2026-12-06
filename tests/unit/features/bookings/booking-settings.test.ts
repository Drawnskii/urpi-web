import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bookingApi } from '@/features/bookings/api/booking-api'
import { deadlineChoices } from '@/features/bookings/model/booking-settings'
import { configureHttp } from '@/shared/api/http-client'

describe('the confirmation deadline', () => {
  it('says how long before the start in words', () => {
    expect(deadlineChoices(90).map((choice) => choice.label)).toEqual([
      'At the start',
      '30 minutes before',
      '1 hour before',
      '1 hour 30 minutes before',
      '2 hours before',
      '3 hours before',
      '6 hours before',
      '12 hours before',
      '24 hours before',
    ])
  })

  it('offers the usual choices, and the business’s own in its place when it is not one of them', () => {
    expect(deadlineChoices(60).map((choice) => choice.value)).toEqual(['0', '30', '60', '120', '180', '360', '720', '1440'])
    expect(deadlineChoices(90).map((choice) => choice.value)).toEqual(['0', '30', '60', '90', '120', '180', '360', '720', '1440'])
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
    const settings = { several_appointments_per_day: true, auto_accept_orders: false, confirmation_deadline_minutes: 120 }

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
