import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { formatDateTime, formatMoney } from '@/shared/lib'

import { useMoveOrder } from '../api/booking-mutations'
import { clientLabel } from '../model/appointment-calendar'
import {
  MOVES_NEEDING_A_REASON,
  ORDER_MOVES,
  ORDER_STATUS_LABELS,
  orderMoveLabel,
  orderStatusVariant,
  orderTotalLabel,
  type ListedOrder,
  type Order,
  type OrderStatus,
} from '../model/booking'
import { OrderReasonDialog, type ReasonedMove } from './order-reason-dialog'

interface OrderDrawerProps {
  order: ListedOrder
  onMoved: (moved: Order) => void // the order as it is now: the list may no longer hold it (a filter by status)
  onClose: () => void
  renderPayments?: (order: ListedOrder) => ReactNode // what the page puts in the drawer: payments is another feature
}

const isReasoned = (status: OrderStatus): status is ReasonedMove => MOVES_NEEDING_A_REASON.includes(status)

// One order beside the list: who and what and when, its lines and notes, the chat, and what a member does with it:
// accept or reject it, move it along, or cancel it (rejecting and cancelling say why)
export function OrderDrawer({ order, onMoved, onClose, renderPayments }: OrderDrawerProps) {
  const [asking, setAsking] = useState<ReasonedMove>()
  const move = useMoveOrder()
  const label = clientLabel(order)
  const moves = ORDER_MOVES[order.status]

  function handleMove(status: OrderStatus, reason?: string) {
    move.mutate(
      { orderId: order.id, status, reason },
      {
        onSuccess: (moved) => {
          toast.success(`Order ${ORDER_STATUS_LABELS[status].toLowerCase()}`)
          setAsking(undefined)
          onMoved(moved)
        },
        // The reason's dialog shows its own error
        onError: (error) => !asking && toast.error(error.message),
      },
    )
  }

  function handleCloseAsking() {
    move.reset()
    setAsking(undefined)
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{order.order_number}</SheetTitle>
          <SheetDescription>{label}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={orderStatusVariant(order.status)}>{ORDER_STATUS_LABELS[order.status]}</Badge>
            <span className="text-body-sm text-muted-foreground">
              {order.fulfillment === 'DELIVERY' ? 'Delivery' : 'Pickup'}
            </span>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm">
            <dt className="text-muted-foreground">Due</dt>
            <dd>
              <time dateTime={order.due_at}>{formatDateTime(order.due_at)}</time>
            </dd>
            <dt className="text-muted-foreground">Client</dt>
            <dd>
              <Link
                to="/clients/$clientId"
                params={{ clientId: order.client_id }}
                className="underline underline-offset-4"
              >
                {label}
              </Link>
              {order.client_name && order.client_phone_number && (
                <span className="text-muted-foreground"> · {order.client_phone_number}</span>
              )}
            </dd>
            {order.delivery_address && (
              <>
                <dt className="text-muted-foreground">Address</dt>
                <dd className="whitespace-pre-wrap">{order.delivery_address}</dd>
              </>
            )}
            {order.notes && (
              <>
                <dt className="text-muted-foreground">Notes</dt>
                <dd className="whitespace-pre-wrap">{order.notes}</dd>
              </>
            )}
            <dt className="text-muted-foreground">Created</dt>
            <dd>
              <time dateTime={order.created_at}>{formatDateTime(order.created_at)}</time>
            </dd>
          </dl>
          <section aria-label="Lines" className="flex flex-col gap-2">
            <h3 className="text-body-sm font-medium">Items</h3>
            <ul className="flex flex-col divide-y rounded-lg border text-body-sm">
              {order.lines.map((line, index) => (
                <li key={`${line.item_id ?? line.name}-${index}`} className="flex items-baseline justify-between gap-3 p-2">
                  <span>
                    {line.quantity} × {line.name}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {line.unit_price && line.currency
                      ? formatMoney(String((Math.round(Number(line.unit_price) * 100) * line.quantity) / 100), line.currency)
                      : 'Price on request'}
                  </span>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-3 p-2 font-medium">
                <span>Total</span>
                <span className="tabular-nums">{orderTotalLabel(order)}</span>
              </li>
            </ul>
          </section>
          {renderPayments?.(order)}
          <Button asChild variant="outline" className="self-start">
            <Link to="/chats/$chatId" params={{ chatId: order.chat_id }}>
              <MessageSquareIcon aria-hidden="true" />
              Open the chat
            </Link>
          </Button>
          {moves.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                {/* The first move is the normal next step */}
                {moves.map((status, index) => (
                  <Button
                    key={status}
                    variant={index === 0 ? 'default' : 'outline'}
                    disabled={move.isPending}
                    onClick={() => (isReasoned(status) ? setAsking(status) : handleMove(status))}
                  >
                    {orderMoveLabel(status, order.fulfillment)}
                  </Button>
                ))}
              </div>
              <p className="text-body-sm text-muted-foreground">The client is not messaged by these: tell them in the chat.</p>
            </div>
          )}
        </div>
        {asking && (
          <OrderReasonDialog
            order={order}
            move={asking}
            isPending={move.isPending}
            error={move.error?.message}
            onSubmit={(reason) => handleMove(asking, reason)}
            onClose={handleCloseAsking}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
