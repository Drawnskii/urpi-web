import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { Badge } from '@/shared/components/ui/badge'
import { t, tx } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { bookingQueries } from '../api/booking-queries'
import {
  ORDER_STATUS_LABELS,
  orderItemsLabel,
  orderPaymentLabel,
  orderStatusVariant,
  orderTotalLabel,
} from '../model/booking'

interface ClientOrdersProps {
  clientId: string
}

// A client's placed orders, latest due first. Only for a business with the orders module: its route says no otherwise
export function ClientOrders({ clientId }: ClientOrdersProps) {
  const { data: orders, isPending, isError } = useQuery(bookingQueries.clientOrders(clientId))

  if (isPending) return <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The orders could not be loaded.')}
      </p>
    )
  }
  if (orders.length === 0) return <p className="text-body-sm text-muted-foreground">{t('No orders yet.')}</p>

  return (
    <ul className="flex flex-col gap-1">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            to="/chats/$chatId"
            params={{ chatId: order.chat_id }}
            className="flex flex-col gap-0.5 rounded-lg p-2 outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-medium">{orderItemsLabel(order)}</span>
              <Badge variant={orderStatusVariant(order.status)}>{ORDER_STATUS_LABELS[order.status]}</Badge>
            </span>
            <span className="text-body-sm text-muted-foreground">
              <span className="font-mono">{order.order_number}</span> ·{' '}
              {tx('Due {dateTime}', { dateTime: <time dateTime={order.due_at}>{formatDateTime(order.due_at)}</time> })} · {orderTotalLabel(order)}
              {order.payment_status !== 'UNPAID' && ` · ${orderPaymentLabel(order)}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
