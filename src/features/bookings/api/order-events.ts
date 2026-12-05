import type { QueryClient } from '@tanstack/react-query'

import type { LiveEventsSubscriber } from '@/shared/api'

import { bookingKeys } from './booking-queries'

// The orders' part of the live events stream: a placed order appeared or changed (placed, changed or cancelled by its
// client, moved by a member in any tab), so the lists read again. The event names the order, not its data, and has no
// catch-up: after a gap in the stream the lists are read again too
export function orderLiveEvents(queryClient: QueryClient): LiveEventsSubscriber {
  const refetch = () => {
    void queryClient.invalidateQueries({ queryKey: bookingKeys.orders() })
    void queryClient.invalidateQueries({ queryKey: bookingKeys.clientOrdersOf() })
  }
  return {
    events: { 'orders.changed': refetch, resync: refetch },
    onReconnect: refetch,
  }
}
