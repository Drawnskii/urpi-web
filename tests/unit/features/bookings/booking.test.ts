import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bookingApi } from '@/features/bookings/api/booking-api'
import {
  appointmentTimeLabel,
  orderItemsLabel,
  orderPaymentLabel,
  orderTotalLabel,
  type OrderLine,
} from '@/features/bookings/model/booking'
import { configureHttp } from '@/shared/api/http-client'

describe('booking labels', () => {
  it('lists what an order holds, with its unit and what was asked for it', () => {
    const plain: OrderLine = {
      item_id: null,
      name: 'Pan',
      unit_price: '1.00',
      currency: 'USD',
      quantity: '2.000',
      unit: null,
      notes: null,
      options: [],
      subtotal: '2.00',
    }
    const lines = [plain, { ...plain, name: 'Queso', quantity: '0.500', unit: 'por kilo', notes: 'sin sal' }]

    expect(orderItemsLabel({ lines })).toMatch(/^2 × Pan, 0[.,]5 × Queso \(por kilo\): sin sal$/)
  })

  it('says what was paid', () => {
    const order = { amount_paid: '5.00', currency: 'USD' }

    expect(orderPaymentLabel({ ...order, payment_status: 'UNPAID' })).toBe('Not paid')
    expect(orderPaymentLabel({ ...order, payment_status: 'DEPOSIT' })).toMatch(/^Deposit .*5[.,]00$/)
    expect(orderPaymentLabel({ ...order, payment_status: 'PAID' })).toBe('Paid')
  })

  it('shows an order’s total with its currency, and that it is to confirm while a price is', () => {
    expect(orderTotalLabel({ total: '12.50', currency: 'USD' })).toMatch(/12[.,]50/)
    expect(orderTotalLabel({ total: null, currency: null })).toBe('To confirm')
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

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/bookings\/orders\?client_id=c1&sort=DUE&descending=true&limit=100$/)
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/bookings\/appointments\?client_id=c1$/)
  })

  it('lists the appointments, the hours and the free times of what the calendar shows', async () => {
    await bookingApi.listAppointments('2026-11-30', '2026-12-06')
    await bookingApi.getOpeningHours('2026-11-30', '2026-12-06')
    await bookingApi.getAvailability({ day: '2026-12-01', serviceId: 's1', movingId: 'a1' })
    await bookingApi.getAvailability({ day: '2026-12-01', serviceId: 's1' })

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/bookings\/appointments\?from=2026-11-30&to=2026-12-06$/)
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/bookings\/schedule\?from=2026-11-30&to=2026-12-06$/)
    expect(fetchMock.mock.calls[2][0]).toMatch(
      /\/bookings\/availability\?day=2026-12-01&service_id=s1&ignoring_appointment_id=a1$/,
    )
    expect(fetchMock.mock.calls[3][0]).toMatch(/\/bookings\/availability\?day=2026-12-01&service_id=s1$/)
  })

  it('lists a page of orders with the filters by the backend’s names, and no sort for the default', async () => {
    await bookingApi.listOrders({ filters: { status: 'PLACED', q: 'torta', from: '2026-12-01', min: '5' }, limit: 26, offset: 25 })
    await bookingApi.listOrders({ filters: {}, sort: 'TOTAL', descending: true, limit: 100, offset: 0 })

    expect(fetchMock.mock.calls[0][0]).toMatch(
      /\/bookings\/orders\?status=PLACED&search=torta&due_from=2026-12-01&min_total=5&limit=26&offset=25$/,
    )
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/bookings\/orders\?sort=TOTAL&descending=true&limit=100&offset=0$/)
  })

  it('moves an order to a status, with the reason when there is one', async () => {
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({}), { status: 200 }))

    await bookingApi.moveOrder('o1', 'ACCEPTED')
    await bookingApi.moveOrder('o1', 'CANCELLED', 'No hay harina')

    const sent = fetchMock.mock.calls.map(([url, init]) => [String(url).replace(/^.*\/bookings/, ''), init?.method, init?.body])
    expect(sent).toEqual([
      ['/orders/o1/status', 'POST', JSON.stringify({ status: 'ACCEPTED' })],
      ['/orders/o1/status', 'POST', JSON.stringify({ status: 'CANCELLED', reason: 'No hay harina' })],
    ])
  })

  it('books, moves, cancels and closes an appointment', async () => {
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({}), { status: 200 }))

    await bookingApi.book({ client_id: 'c1', service_id: 's1', day: '2026-12-01', start: '09:00:00', notes: null })
    await bookingApi.reschedule('a1', { day: '2026-12-02', start: '10:00:00' })
    await bookingApi.cancel('a1', 'closed')
    await bookingApi.close('a1', 'NO_SHOW')

    const sent = fetchMock.mock.calls.map(([url, init]) => [String(url).replace(/^.*\/bookings/, ''), init?.method, init?.body])
    expect(sent).toEqual([
      ['/appointments', 'POST', JSON.stringify({ client_id: 'c1', service_id: 's1', day: '2026-12-01', start: '09:00:00', notes: null })],
      ['/appointments/a1/reschedule', 'POST', JSON.stringify({ day: '2026-12-02', start: '10:00:00' })],
      ['/appointments/a1/cancel', 'POST', JSON.stringify({ reason: 'closed' })],
      ['/appointments/a1/close', 'POST', JSON.stringify({ outcome: 'NO_SHOW' })],
    ])
  })
})
