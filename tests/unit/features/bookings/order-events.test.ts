import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'

import { bookingKeys } from '@/features/bookings/api/booking-queries'
import { orderLiveEvents } from '@/features/bookings/api/order-events'
import { parseOrdersSearch } from '@/features/bookings/model/order-filters'

function filled() {
  const queryClient = new QueryClient()
  const list = bookingKeys.orderList(parseOrdersSearch({}))
  queryClient.setQueryData(list, [])
  queryClient.setQueryData(bookingKeys.clientOrders('c1'), [])
  queryClient.setQueryData(bookingKeys.services(), [])
  return { queryClient, list }
}

const stale = (queryClient: QueryClient, key: readonly unknown[]) => queryClient.getQueryState(key)?.isInvalidated

describe('orderLiveEvents', () => {
  it.each(['orders.changed', 'resync'])('reads the orders again on %s: the lists, and the clients’ own', (event) => {
    const { queryClient, list } = filled()

    orderLiveEvents(queryClient).events[event](undefined)

    expect(stale(queryClient, list)).toBe(true)
    expect(stale(queryClient, bookingKeys.clientOrders('c1'))).toBe(true)
    expect(stale(queryClient, bookingKeys.services())).toBe(false) // not an order
  })

  it('reads them again when the stream comes back', () => {
    const { queryClient, list } = filled()

    orderLiveEvents(queryClient).onReconnect?.()

    expect(stale(queryClient, list)).toBe(true)
  })
})
