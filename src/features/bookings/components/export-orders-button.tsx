import { useMutation } from '@tanstack/react-query'
import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'
import { downloadFile, formatCount, toLocalDay } from '@/shared/lib'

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

interface ExportOrdersButtonProps {
  search: OrdersSearch
}

// Downloads the orders the filters take in, all of them and not the page shown, as a CSV
export function ExportOrdersButton({ search }: ExportOrdersButtonProps) {
  const exportOrders = useMutation({
    mutationFn: () => fetchAll(search),
    onSuccess: ({ orders, isComplete }) => {
      if (orders.length === 0) return toast.info(t('There are no orders to export'))
      const file = new Blob([ordersCsv(orders)], { type: 'text/csv;charset=utf-8' })
      downloadFile(file, `orders-${toLocalDay(new Date().toISOString())}.csv`)
      if (!isComplete) toast.info(t('The file has the first {count} orders: narrow the filters for the rest', { count: formatCount(MAX_ORDERS) }))
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <Button type="button" variant="outline" disabled={exportOrders.isPending} onClick={() => exportOrders.mutate()}>
      <DownloadIcon aria-hidden="true" />
      {exportOrders.isPending ? t('Preparing…') : t('Export CSV')}
    </Button>
  )
}
