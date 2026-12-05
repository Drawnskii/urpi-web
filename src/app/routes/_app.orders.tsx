import { createFileRoute } from '@tanstack/react-router'

import { bookingQueries, parseOrdersSearch } from '@/features/bookings'
import { OrdersPage } from '@/pages/orders/orders-page'
import { OrdersPageSkeleton } from '@/pages/orders/orders-page-skeleton'

// The filters, the sort and the page are in the address; the open order is not
export const Route = createFileRoute('/_app/orders')({
  validateSearch: parseOrdersSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(bookingQueries.orderList(deps)),
  pendingComponent: OrdersPageSkeleton,
  component: OrdersPage,
})
