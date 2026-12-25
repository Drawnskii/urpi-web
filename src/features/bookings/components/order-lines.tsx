import { t } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib'

import { orderLineLabel, orderTotalLabel, type Order } from '../model/booking'

interface OrderLinesProps {
  order: Order
}

// What an order holds and owes: each line with what was asked for it, then what is added or taken off, and the total
export function OrderLines({ order }: OrderLinesProps) {
  // Without a total there is no order currency: a priced line's, which an order has one of
  const currency = order.currency ?? order.lines.find((line) => line.currency)?.currency ?? 'USD'
  const amounts = [
    order.subtotal !== null && { label: t('Subtotal'), amount: order.subtotal },
    order.fulfillment === 'DELIVERY' && { label: t('Delivery fee'), amount: order.delivery_fee },
    Number(order.discount) > 0 && { label: t('Discount'), amount: `-${order.discount}` },
  ].filter((row) => row !== false)

  return (
    <ul className="divide-y rounded-lg border text-body-sm">
      {order.lines.map((line, index) => (
        <li key={`${line.item_id ?? line.name}-${index}`} className="flex items-baseline justify-between gap-3 p-2">
          <span>
            {orderLineLabel(line)}
            {line.notes && <span className="block whitespace-pre-wrap text-muted-foreground">{line.notes}</span>}
          </span>
          <span className="shrink-0 tabular-nums text-muted-foreground">
            {line.subtotal !== null && line.currency ? formatMoney(line.subtotal, line.currency) : t('Price on request')}
          </span>
        </li>
      ))}
      {/* A subtotal alone says nothing the total doesn't */}
      {amounts.some((row) => row.label !== t('Subtotal')) &&
        amounts.map(({ label, amount }) => (
          <li key={label} className="flex items-baseline justify-between gap-3 px-2 py-1 text-muted-foreground">
            <span>{label}</span>
            <span className="tabular-nums">{formatMoney(amount, currency)}</span>
          </li>
        ))}
      <li className="flex items-baseline justify-between gap-3 p-2 font-medium">
        <span>{t('Total')}</span>
        <span className="tabular-nums">{orderTotalLabel(order)}</span>
      </li>
    </ul>
  )
}
