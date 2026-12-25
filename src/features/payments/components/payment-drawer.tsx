import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useCancelPayment, useConfirmPayment, useRejectPayment } from '../api/payments-mutations'
import {
  clientLabel,
  owedLabel,
  paidLabel,
  PAYMENT_STATUS_LABELS,
  paymentStatusVariant,
  SUBJECT_KIND_LABELS,
  warningsOf,
  type Payment,
} from '../model/payments'
import { ConfirmPaymentDialog } from './confirm-payment-dialog'
import { ReceiptFile } from './receipt-file'
import { RejectPaymentDialog } from './reject-payment-dialog'

interface PaymentDrawerProps {
  payment: Payment
  onClose: () => void
}

type Asking = 'confirm' | 'reject'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="contents">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="wrap-break-word">{children}</dd>
    </div>
  )
}

// One payment beside the list: who owes what for what, the receipt next to what the model read on it and what to look at
// twice, and what a member does: confirm it (the order goes on, the seat is taken), reject it, or say nobody owes it
export function PaymentDrawer({ payment, onClose }: PaymentDrawerProps) {
  const [asking, setAsking] = useState<Asking>()
  const confirm = useConfirmPayment()
  const reject = useRejectPayment()
  const cancel = useCancelPayment()
  const reading = payment.receipt_reading
  const warnings = warningsOf(payment)
  const open = payment.status === 'PENDING' || payment.status === 'RECEIVED'

  function done(message: string) {
    return {
      onSuccess: () => {
        toast.success(message)
        setAsking(undefined)
        onClose()
      },
    }
  }

  return (
    <>
      <Sheet open onOpenChange={(isOpen) => !isOpen && onClose()}>
        <SheetContent className="flex flex-col gap-4 overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              {payment.label}
              <Badge variant={paymentStatusVariant(payment.status)}>{PAYMENT_STATUS_LABELS[payment.status]}</Badge>
            </SheetTitle>
            <SheetDescription>
              {clientLabel(payment)} · {SUBJECT_KIND_LABELS[payment.subject_kind]}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-4">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm">
              <Row label={t('Owed')}>{owedLabel(payment)}</Row>
              {payment.amount_confirmed !== null && <Row label={t('Confirmed##payment')}>{paidLabel(payment)}</Row>}
              {payment.method_label && <Row label={t('Paid by')}>{payment.method_label}</Row>}
              <Row label={t('Pay before')}>
                <time dateTime={payment.due_at}>{formatDateTime(payment.due_at)}</time>
              </Row>
              {payment.reason && <Row label={t('Reason')}>{payment.reason}</Row>}
            </dl>

            {warnings.length > 0 && (
              <ul className="flex flex-col gap-1 rounded-lg border border-destructive/40 p-3 text-body-sm text-destructive">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}

            {payment.chat_id && payment.receipt_message_id && (
              <ReceiptFile chatId={payment.chat_id} messageId={payment.receipt_message_id} />
            )}
            {reading && (
              <section aria-label={t('What was read on the receipt')} className="flex flex-col gap-1">
                <h3 className="text-body-sm font-medium">{t('What the model read (check it yourself)')}</h3>
                {reading.is_receipt ? (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm">
                    <Row label={t('Amount')}>{reading.amount ? `${reading.amount} ${reading.currency ?? ''}` : t('Not read')}</Row>
                    <Row label={t('Date')}>{reading.paid_on ?? t('Not read')}</Row>
                    <Row label={t('Paid to')}>{reading.destination ?? t('Not read')}</Row>
                    <Row label={t('Reference')}>{reading.reference ?? t('Not read')}</Row>
                    <Row label={t('Paid by')}>{reading.payer ?? t('Not read')}</Row>
                  </dl>
                ) : (
                  <p className="text-body-sm text-muted-foreground">{t('It doesn’t look like a proof of payment.')}</p>
                )}
              </section>
            )}

            <div className="flex flex-wrap gap-2">
              {payment.status === 'RECEIVED' && (
                <>
                  <Button type="button" onClick={() => setAsking('confirm')}>
                    {t('Confirm payment')}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setAsking('reject')}>
                    {t('Reject receipt')}
                  </Button>
                </>
              )}
              {payment.status === 'PENDING' && (
                <Button type="button" onClick={() => setAsking('confirm')}>
                  {t('Confirm without a receipt')}
                </Button>
              )}
              {open && (
                <Button
                  writes
                  type="button"
                  variant="ghost"
                  disabled={cancel.isPending}
                  onClick={() => cancel.mutate({ paymentId: payment.id }, done(t('Payment cancelled')))}
                >
                  {t('Nobody owes it')}
                </Button>
              )}
              {payment.chat_id && (
                <Button asChild variant="outline">
                  <Link to="/chats/$chatId" params={{ chatId: payment.chat_id }}>
                    <MessageSquareIcon />{' '}{t('Open the chat')}
                  </Link>
                </Button>
              )}
            </div>
            {cancel.isError && (
              <p role="alert" className="text-body-sm text-destructive">
                {cancel.error.message}
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
      {asking === 'confirm' && (
        <ConfirmPaymentDialog
          payment={payment}
          isPending={confirm.isPending}
          error={confirm.error?.message}
          onSubmit={(amount) => confirm.mutate({ paymentId: payment.id, amount }, done(t('Payment confirmed')))}
          onClose={() => setAsking(undefined)}
        />
      )}
      {asking === 'reject' && (
        <RejectPaymentDialog
          payment={payment}
          isPending={reject.isPending}
          error={reject.error?.message}
          onSubmit={(reason) => reject.mutate({ paymentId: payment.id, reason }, done(t('Receipt rejected: the client was told')))}
          onClose={() => setAsking(undefined)}
        />
      )}
    </>
  )
}
