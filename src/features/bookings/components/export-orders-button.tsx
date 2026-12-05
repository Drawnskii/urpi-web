import { useMutation } from '@tanstack/react-query'
import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { toLocalDay } from '@/shared/lib'

import { bookingApi } from '../api/booking-api'
import type { ListedOrder } from '../model/booking'
import { ordersCsv } from '../model/order-csv'
import { filtersOf, type OrdersSearch } from '../model/order-filters'

const PAGE = 100 // the most the backend gives at a time
const MAX_ORDERS = 5000

// Every page of what the filters take in, in the list's order: the file is the whole result, not the page on screen
async function fetchAll(search: OrdersSearch) {
  const orders: ListedOrder[] = []
  while (orders.length < MAX_ORDERS) {
    const page = await bookingApi.listOrders({
      filters: filtersOf(search),
      sort: search.sort,
      descending: search.desc,
      limit: PAGE,
      offset: orders.length,
    })
    orders.push(...page)
    if (page.length < PAGE) return { orders, isComplete: true }
  }
  return { orders, isComplete: false }
}

function download(csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `orders-${toLocalDay(new Date().toISOString())}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

interface ExportOrdersButtonProps {
  search: OrdersSearch
}

// Downloads the orders the filters take in, all of them and not the page shown, as a CSV
export function ExportOrdersButton({ search }: ExportOrdersButtonProps) {
  const exportOrders = useMutation({
    mutationFn: () => fetchAll(search),
    onSuccess: ({ orders, isComplete }) => {
      if (orders.length === 0) return toast.info('There are no orders to export')
      download(ordersCsv(orders))
      if (!isComplete) toast.info(`The file has the first ${MAX_ORDERS.toLocaleString()} orders: narrow the filters for the rest`)
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <Button type="button" variant="outline" disabled={exportOrders.isPending} onClick={() => exportOrders.mutate()}>
      <DownloadIcon aria-hidden="true" />
      {exportOrders.isPending ? 'Preparing…' : 'Export CSV'}
    </Button>
  )
}
