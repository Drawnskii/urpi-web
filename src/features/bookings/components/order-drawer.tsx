import { Link } from '@tanstack/react-router'
import { MessageSquareIcon, PrinterIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useMoveOrder } from '../api/booking-mutations'
import { clientLabel } from '../model/appointment-status'
import {
  MOVES_NEEDING_A_REASON,
  ORDER_MOVES,
  ORDER_STATUS_LABELS,
  orderMoveLabel,
  orderPaymentLabel,
  orderStatusVariant,
  type ListedOrder,
  type OrderStatus,
} from '../model/booking'
import { OrderChargesDialog } from './order-charges-dialog'
import { OrderLines } from './order-lines'
import { OrderReasonDialog, type ReasonedMove } from './order-reason-dialog'
import { OrderTicket } from './order-ticket'

interface OrderDrawerProps {
  order: ListedOrder
  onClose: () => void
  renderPayments?: (order: ListedOrder) => ReactNode // what the page puts in the drawer: payments is another feature
}

const isReasoned = (status: OrderStatus): status is ReasonedMove => MOVES_NEEDING_A_REASON.includes(status)

// One order beside the list: who and what and when, its lines, notes and amounts, the chat, its ticket to print, and
// what a member does with it: change its charges, record what was paid, accept or reject it, move it along, or cancel
// it (rejecting and cancelling say why)
export function OrderDrawer({ order, onClose, renderPayments }: OrderDrawerProps) {
  const [asking, setAsking] = useState<ReasonedMove>()
  const [isChanging, setChanging] = useState(false)
  const move = useMoveOrder()
  const label = clientLabel(order)
  const moves = ORDER_MOVES[order.status]

  function handleMove(status: OrderStatus, reason?: string) {
    move.mutate(
      { orderId: order.id, status, reason },
      {
        onSuccess: () => {
          toast.success(t('Order {status}', { status: ORDER_STATUS_LABELS[status].toLowerCase() }))
          setAsking(undefined)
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
              {order.fulfillment === 'DELIVERY' ? t('Delivery') : t('Pickup')}
            </span>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm">
            <dt className="text-muted-foreground">{t('Due')}</dt>
            <dd>
              <time dateTime={order.due_at}>{formatDateTime(order.due_at)}</time>
            </dd>
            <dt className="text-muted-foreground">{t('Client')}</dt>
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
                <dt className="text-muted-foreground">{t('Address')}</dt>
                <dd className="whitespace-pre-wrap">{order.delivery_address}</dd>
              </>
            )}
            {order.notes && (
              <>
                <dt className="text-muted-foreground">{t('Notes')}</dt>
                <dd className="whitespace-pre-wrap">{order.notes}</dd>
              </>
            )}
            <dt className="text-muted-foreground">{t('Payment')}</dt>
            <dd>{orderPaymentLabel(order)}</dd>
            <dt className="text-muted-foreground">{t('Created')}</dt>
            <dd>
              <time dateTime={order.created_at}>{formatDateTime(order.created_at)}</time>
            </dd>
          </dl>
          <section aria-label={t('Lines')} className="flex flex-col gap-2">
            <h3 className="text-body-sm font-medium">{t('Items')}</h3>
            <OrderLines order={order} />
            {order.status === 'PLACED' && (
              <Button type="button" size="sm" variant="outline" className="self-start" onClick={() => setChanging(true)}>
                {t('Delivery fee and discount')}
              </Button>
            )}
          </section>
          {renderPayments?.(order)}
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/chats/$chatId" params={{ chatId: order.chat_id }}>
                <MessageSquareIcon aria-hidden="true" />
                {t('Open the chat')}
              </Link>
            </Button>
            <Button type="button" variant="outline" onClick={() => window.print()}>
              <PrinterIcon aria-hidden="true" />
              {t('Print')}
            </Button>
          </div>
          {moves.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                {/* The first move is the normal next step */}
                {moves.map((status, index) => (
                  <Button writes
                    key={status}
                    variant={index === 0 ? 'default' : 'outline'}
                    disabled={move.isPending}
                    onClick={() => (isReasoned(status) ? setAsking(status) : handleMove(status))}
                  >
                    {orderMoveLabel(status, order.fulfillment)}
                  </Button>
                ))}
              </div>
              <p className="text-body-sm text-muted-foreground">{t('The client is not messaged by these: tell them in the chat.')}</p>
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
        {isChanging && <OrderChargesDialog order={order} onClose={() => setChanging(false)} />}
        <OrderTicket order={order} />
      </SheetContent>
    </Sheet>
  )
}
