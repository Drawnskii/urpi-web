import {
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
  type Updater,
} from '@tanstack/react-table'
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react'
import { useMemo } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { t } from '@/shared/i18n'
import { formatDateTime, formatShortDate } from '@/shared/lib'

import { clientLabel } from '../model/appointment-status'
import {
  ORDER_STATUS_LABELS,
  orderItemsLabel,
  orderPaymentLabel,
  orderStatusVariant,
  orderTotalLabel,
  type ListedOrder,
  type OrderSort,
} from '../model/booking'
import type { OrdersSearch } from '../model/order-filters'

const features = tableFeatures({ rowSortingFeature })
const helper = createColumnHelper<typeof features, ListedOrder>()

// The columns a member can sort by, and what the backend sorts by for each
const COLUMN_SORTS: Record<string, OrderSort> = { number: 'NUMBER', total: 'TOTAL', due: 'DUE', created: 'CREATED' }
const sortColumnOf = (sort: OrderSort | undefined) => Object.keys(COLUMN_SORTS).find((id) => COLUMN_SORTS[id] === sort)

const columns = helper.columns([
  helper.accessor('order_number', {
    id: 'number',
    header: t('Order'),
    cell: ({ row }) => (
      // A button for the keyboard: the row's click opens the order
      <button
        type="button"
        className="rounded-sm text-left font-mono font-medium underline-offset-2 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        {row.original.order_number}
      </button>
    ),
  }),
  helper.display({
    id: 'client',
    header: t('Client'),
    enableSorting: false,
    cell: ({ row }) => (
      <>
        {clientLabel(row.original)}
        {row.original.client_name && row.original.client_phone_number && (
          <p className="text-body-sm text-muted-foreground tabular-nums">{row.original.client_phone_number}</p>
        )}
      </>
    ),
  }),
  helper.display({
    id: 'items',
    header: t('Items'),
    enableSorting: false,
    cell: ({ row }) => <span className="line-clamp-2 max-w-64">{orderItemsLabel(row.original)}</span>,
  }),
  helper.accessor('total', {
    id: 'total',
    header: t('Total'),
    cell: ({ row }) => orderTotalLabel(row.original),
  }),
  helper.accessor('due_at', {
    id: 'due',
    header: t('Due'),
    cell: ({ row }) => <time dateTime={row.original.due_at}>{formatDateTime(row.original.due_at)}</time>,
  }),
  helper.display({
    id: 'status',
    header: t('Status'),
    enableSorting: false,
    cell: ({ row }) => (
      <>
        <Badge variant={orderStatusVariant(row.original.status)}>{ORDER_STATUS_LABELS[row.original.status]}</Badge>
        {row.original.payment_status !== 'UNPAID' && (
          <p className="text-body-sm text-muted-foreground">{orderPaymentLabel(row.original)}</p>
        )}
      </>
    ),
  }),
  helper.accessor('created_at', {
    id: 'created',
    header: t('Created'),
    cell: ({ row }) => formatShortDate(row.original.created_at),
  }),
])

interface OrdersTableProps {
  orders: ListedOrder[]
  search: OrdersSearch
  onSearchChange: (next: Partial<OrdersSearch>) => void
  onOpen: (order: ListedOrder) => void
  isFetching: boolean
}

// A page of orders, sorted by the backend (the table only shows how). A row opens its order
export function OrdersTable({ orders, search, onSearchChange, onOpen, isFetching }: OrdersTableProps) {
  // No sort in the address: soonest due first
  const sorting: SortingState = useMemo(
    () => [{ id: sortColumnOf(search.sort) ?? 'due', desc: Boolean(search.desc) }],
    [search.sort, search.desc],
  )

  const table = useTable({
    features,
    columns,
    data: orders,
    manualSorting: true,
    enableSortingRemoval: false, // a click goes from ascending to descending and back: the list is always sorted
    state: { sorting },
    onSortingChange: (updater: Updater<SortingState>) => {
      const [first] = typeof updater === 'function' ? updater(sorting) : updater
      onSearchChange({ sort: COLUMN_SORTS[first.id], desc: first.desc || undefined, page: 1 })
    },
  })

  return (
    <div className="overflow-hidden rounded-lg border" aria-busy={isFetching}>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const direction = header.column.getIsSorted()
                return (
                  <TableHead
                    key={header.id}
                    aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}
                  >
                    {header.column.getCanSort() ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="-ml-2"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        {direction === 'asc' ? (
                          <ArrowUpIcon aria-hidden="true" />
                        ) : direction === 'desc' ? (
                          <ArrowDownIcon aria-hidden="true" />
                        ) : (
                          <ArrowUpDownIcon aria-hidden="true" className="opacity-40" />
                        )}
                      </Button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className="cursor-pointer" onClick={() => onOpen(row.original)}>
              {row.getAllCells().map((cell) => (
                <TableCell key={cell.id}>
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-8 text-center text-muted-foreground">
                {t('No orders match.')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
