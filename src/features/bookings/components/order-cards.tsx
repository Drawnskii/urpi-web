import { Badge } from '@/shared/components/ui/badge'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { clientLabel } from '../model/appointment-status'
import {
  ORDER_STATUS_LABELS,
  orderItemsLabel,
  orderPaymentLabel,
  orderStatusVariant,
  orderTotalLabel,
  type ListedOrder,
} from '../model/booking'

interface OrderCardsProps {
  orders: ListedOrder[]
  onOpen: (order: ListedOrder) => void
  isFetching: boolean
}

// The orders on a phone: a card each instead of a row, soonest due first as the list is
export function OrderCards({ orders, onOpen, isFetching }: OrderCardsProps) {
  if (orders.length === 0) return <p className="py-8 text-center text-muted-foreground">{t('No orders match.')}</p>

  return (
    <ul className="flex flex-col gap-2" aria-busy={isFetching}>
      {orders.map((order) => (
        <li key={order.id}>
          <button
            type="button"
            onClick={() => onOpen(order)}
            className="flex w-full flex-col gap-1 rounded-lg border p-3 text-left outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono font-medium">{order.order_number}</span>
              <Badge variant={orderStatusVariant(order.status)}>{ORDER_STATUS_LABELS[order.status]}</Badge>
            </span>
            <span>{clientLabel(order)}</span>
            <span className="line-clamp-2 text-body-sm text-muted-foreground">{orderItemsLabel(order)}</span>
            <span className="flex items-center justify-between gap-2 text-body-sm">
              <time dateTime={order.due_at}>{t('Due {dateTime}', { dateTime: formatDateTime(order.due_at) })}</time>
              <span className="font-medium tabular-nums">
                {orderTotalLabel(order)}
                {order.payment_status !== 'UNPAID' && ` · ${orderPaymentLabel(order)}`}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
