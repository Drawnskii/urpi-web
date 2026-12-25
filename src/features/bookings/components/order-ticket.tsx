import { createPortal } from 'react-dom'

import { useCurrentTenant } from '@/features/tenants'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { clientLabel } from '../model/appointment-status'
import { orderPaymentLabel, type ListedOrder } from '../model/booking'
import { OrderLines } from './order-lines'

interface OrderTicketProps {
  order: ListedOrder
}

// The order on paper, for the kitchen or the delivery. Only printed: index.css leaves the rest of the page out
export function OrderTicket({ order }: OrderTicketProps) {
  const tenant = useCurrentTenant()

  return createPortal(
    <div className="print-sheet hidden flex-col gap-3 print:flex">
      <header>
        <p className="text-body-sm">{tenant?.name}</p>
        <h2 className="text-h3">{t('Order {order_number}', { order_number: order.order_number })}</h2>
      </header>
      <p>
        {order.fulfillment === 'DELIVERY' ? t('Delivery') : t('Pickup')} · {formatDateTime(order.due_at)}
      </p>
      <p>
        {clientLabel(order)}
        {order.client_name && order.client_phone_number && ` · ${order.client_phone_number}`}
      </p>
      {order.delivery_address && <p className="whitespace-pre-wrap">{order.delivery_address}</p>}
      {order.notes && <p className="whitespace-pre-wrap">{t('Note: {notes}', { notes: order.notes })}</p>}
      <OrderLines order={order} />
      <p>{orderPaymentLabel(order)}</p>
    </div>,
    document.body,
  )
}
