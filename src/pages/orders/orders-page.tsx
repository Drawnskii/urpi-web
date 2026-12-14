import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useState } from 'react'

import {
  ExportOrdersButton,
  OrderCards,
  OrderDrawer,
  OrdersFilters,
  OrdersTable,
  ORDERS_PAGE_SIZE,
  bookingQueries,
  filtersOf,
  type ListedOrder,
  type OrderFilters,
  type OrdersSearch,
} from '@/features/bookings'
import { SubjectPayments } from '@/features/payments'
import { Pager } from '@/shared/components/pager'
import { useIsMobile } from '@/shared/hooks'

const route = getRouteApi('/_app/orders')

export function OrdersPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const isMobile = useIsMobile()
  const { data: found, isFetching } = useSuspenseQuery(bookingQueries.orderList(search))
  // The list asks for one more than a page, to know whether there's a next one
  const orders = found.slice(0, ORDERS_PAGE_SIZE)
  // The order open in the drawer: as the list has it now (a live change shows), else as it was when opened or moved
  // (a filter by status no longer holds it once it moves)
  const [opened, setOpened] = useState<ListedOrder>()
  const open = (opened && orders.find((order) => order.id === opened.id)) ?? opened

  function handleSearchChange(next: Partial<OrdersSearch>) {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
  }

  // A new filter starts the pages over
  function handleFiltersChange(next: OrderFilters) {
    handleSearchChange({ ...filtersOf({}), ...next, page: 1 })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">Orders</h1>
        <ExportOrdersButton search={search} />
      </header>
      <OrdersFilters filters={search} onChange={handleFiltersChange} />
      <div className="flex flex-col gap-3">
        {isMobile ? (
          <OrderCards orders={orders} onOpen={setOpened} isFetching={isFetching} />
        ) : (
          <OrdersTable
            orders={orders}
            search={search}
            onSearchChange={handleSearchChange}
            onOpen={setOpened}
            isFetching={isFetching}
          />
        )}
        <Pager
          page={search.page}
          hasNext={found.length > ORDERS_PAGE_SIZE}
          onPageChange={(page) => handleSearchChange({ page })}
        />
      </div>
      {open && (
        <OrderDrawer
          order={open}
          onMoved={(moved) => setOpened({ ...open, ...moved })}
          onClose={() => setOpened(undefined)}
          renderPayments={(order) => (
            <SubjectPayments subject={{ kind: 'ORDER', id: order.id, currency: order.currency ?? 'USD' }} />
          )}
        />
      )}
    </div>
  )
}
