import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { t } from '@/shared/i18n'

import { paymentsQueries } from '../api/payments-queries'
import { owedLabel, PAYMENT_STATUS_LABELS, paymentStatusVariant, type Payment } from '../model/payments'
import { PaymentDrawer } from './payment-drawer'

interface ClientPaymentsProps {
  clientId: string
}

// A client's payments, for the chat's side panel: what they owe, what they sent. A receipt in the conversation is one
// tap away from its confirmation
export function ClientPayments({ clientId }: ClientPaymentsProps) {
  const { data: payments, isPending, isError } = useQuery(paymentsQueries.list({ clientId }))
  const [open, setOpen] = useState<Payment>()

  if (isPending) return <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The payments could not be loaded.')}
      </p>
    )
  }
  if (payments.length === 0) return <p className="text-body-sm text-muted-foreground">{t('No payments yet.')}</p>

  return (
    <>
      <ul className="flex flex-col gap-1">
        {payments.map((payment) => (
          <li key={payment.id}>
            <button
              type="button"
              onClick={() => setOpen(payment)}
              className="flex w-full flex-col gap-0.5 rounded-lg p-2 text-left outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate font-medium">{payment.label}</span>
                <Badge variant={paymentStatusVariant(payment.status)}>{PAYMENT_STATUS_LABELS[payment.status]}</Badge>
              </span>
              <span className="text-body-sm text-muted-foreground">{owedLabel(payment)}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && <PaymentDrawer payment={payments.find((p) => p.id === open.id) ?? open} onClose={() => setOpen(undefined)} />}
    </>
  )
}
