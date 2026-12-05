import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bookingApi } from '@/features/bookings/api/booking-api'
import { appointmentTimeLabel, orderItemsLabel, orderTotalLabel } from '@/features/bookings/model/booking'
import { configureHttp } from '@/shared/api/http-client'

describe('booking labels', () => {
  it('lists what an order holds', () => {
    const lines = [
      { item_id: null, name: 'Pan', unit_price: '1.00', currency: 'USD', quantity: 2 },
      { item_id: 'i', name: 'Torta', unit_price: null, currency: null, quantity: 1 },
    ]

    expect(orderItemsLabel({ lines })).toBe('2 × Pan, 1 × Torta')
  })

  it('shows an order’s total with its currency, and nothing while a price is to be confirmed', () => {
    expect(orderTotalLabel({ total: '12.50', currency: 'USD' })).toMatch(/12[.,]50/)
    expect(orderTotalLabel({ total: null, currency: null })).toBeNull()
  })

  it('shows an appointment’s time without seconds', () => {
    expect(appointmentTimeLabel({ start: '09:00:00', end: '10:30:00' })).toBe('09:00–10:30')
  })
})

describe('bookingApi', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify([]), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('lists a client’s orders and appointments by their id', async () => {
    await bookingApi.listClientOrders('c1')
    await bookingApi.listClientAppointments('c1')

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/bookings\/orders\?client_id=c1$/)
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/bookings\/appointments\?client_id=c1$/)
  })
})
