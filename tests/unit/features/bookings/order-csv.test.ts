import { describe, expect, it } from 'vitest'

import type { ListedOrder } from '@/features/bookings/model/booking'
import { ordersCsv } from '@/features/bookings/model/order-csv'

function order(more: Partial<ListedOrder> = {}): ListedOrder {
  return {
    id: 'o1',
    order_number: 'ORD-0001',
    client_id: 'c1',
    chat_id: 'chat1',
    title: 'Pan',
    status: 'PLACED',
    fulfillment: 'PICKUP',
    due_at: '2026-12-10T15:00:00Z',
    delivery_address: null,
    notes: null,
    lines: [
      {
        item_id: null,
        name: 'Pan',
        unit_price: '1.50',
        currency: 'USD',
        quantity: '2.000',
        unit: null,
        notes: null,
        options: [],
        subtotal: '3.00',
      },
    ],
    subtotal: '3.00',
    delivery_fee: '0.00',
    discount: '0.00',
    total: '3.00',
    payment_status: 'UNPAID',
    amount_paid: '0.00',
    currency: 'USD',
    placed_at: '2026-12-09T10:00:00Z',
    created_at: '2026-12-09T09:00:00Z',
    client_name: 'Marta Gómez',
    client_phone_number: '+593971111111',
    ...more,
  }
}

const rows = (csv: string) => csv.replace(/^﻿/, '').trimEnd().split('\r\n')

describe('ordersCsv', () => {
  it('starts with the byte mark Excel needs, a header, and a row per order', () => {
    const csv = ordersCsv([order(), order({ order_number: 'ORD-0002' })])

    expect(csv.startsWith(
      '﻿Order,Client,Phone,Status,Fulfillment,Address,Items,Subtotal,Delivery fee,Discount,Total,Currency,Payment,Amount paid,Due,Created,Notes',
    )).toBe(true)
    expect(rows(csv)).toHaveLength(3)
    expect(rows(csv)[1]).toMatch(/^ORD-0001,Marta Gómez,\+593971111111,Placed,Pickup,,2 × Pan,3\.00,0\.00,0\.00,3\.00,USD,Not paid,0\.00,\d{4}-\d{2}-\d{2} \d{2}:\d{2},\d{4}-\d{2}-\d{2} \d{2}:\d{2},$/)
  })

  it('leaves the total empty while a price is to be confirmed', () => {
    const csv = ordersCsv([order({ subtotal: null, total: null, currency: null })])

    expect(rows(csv)[1]).toContain(',2 × Pan,,0.00,0.00,,,')
  })

  it('quotes what holds a comma, a quote or a line break, and doubles the quotes', () => {
    const [, row] = rows(ordersCsv([order({ notes: 'Sin cebolla, "por favor"', delivery_address: 'Calle 1\nCasa azul' })]))

    expect(row).toContain('"Calle 1\nCasa azul"')
    expect(row).toContain('"Sin cebolla, ""por favor"""')
  })

  it('makes text of what a spreadsheet would run as a formula, but not of a phone number', () => {
    const [, row] = rows(ordersCsv([order({ client_name: '=HYPERLINK("http://x")', notes: '@SUM(A1)' })]))

    expect(row).toContain(`"'=HYPERLINK(""http://x"")"`)
    expect(row).toContain(`'@SUM(A1)`)
    expect(row).toContain(',+593971111111,')
  })

  it('names a client with no name by their number, and one who is gone as unknown', () => {
    const csv = ordersCsv([
      order({ client_name: null }),
      order({ client_name: null, client_phone_number: null }),
    ])

    expect(rows(csv)[1]).toMatch(/^ORD-0001,\+593971111111,\+593971111111,/)
    expect(rows(csv)[2]).toMatch(/^ORD-0001,Unknown client,,/)
  })
})
