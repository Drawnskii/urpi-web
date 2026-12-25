import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { paymentsQueries } from '../api/payments-queries'
import {
  owedLabel,
  PAYMENT_STATUS_LABELS,
  paymentStatusVariant,
  type Payment,
} from '../model/payments'
import { PaymentDrawer } from './payment-drawer'
import { SubjectPaymentDialog, type PaymentSubject } from './subject-payment-dialog'

interface SubjectPaymentsProps {
  subject: PaymentSubject
}

// The payments of one order, enrollment or appointment, for its drawer: what was asked, what came, and the two things a
// member does by hand (ask to pay, record a payment). Opening one shows its receipt
export function SubjectPayments({ subject }: SubjectPaymentsProps) {
  const { data: payments, isPending, isError } = useQuery(
    paymentsQueries.list({ subjectKind: subject.kind, subjectId: subject.id }),
  )
  const [dialog, setDialog] = useState<'request' | 'record'>()
  const [open, setOpen] = useState<Payment>()
  const hasOpen = payments?.some((payment) => payment.status === 'PENDING' || payment.status === 'RECEIVED')

  return (
    <section aria-label={t('Payments')} className="flex flex-col gap-2">
      <h3 className="text-body-sm font-medium">{t('Payments')}</h3>
      {isPending && <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('The payments could not be loaded.')}
        </p>
      )}
      {payments && payments.length === 0 && <p className="text-body-sm text-muted-foreground">{t('No payment yet.')}</p>}
      {payments && payments.length > 0 && (
        <ul className="flex flex-col gap-1">
          {payments.map((payment) => (
            <li key={payment.id}>
              <button
                type="button"
                onClick={() => setOpen(payment)}
                className="flex w-full items-center gap-2 rounded-lg p-2 text-left outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex-1">{owedLabel(payment)}</span>
                <Badge variant={paymentStatusVariant(payment.status)}>{PAYMENT_STATUS_LABELS[payment.status]}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        {!hasOpen && (
          <Button type="button" size="sm" variant="outline" onClick={() => setDialog('request')}>
            {t('Ask to pay')}
          </Button>
        )}
        <Button type="button" size="sm" variant="outline" onClick={() => setDialog('record')}>
          {t('Record a payment')}
        </Button>
      </div>
      {dialog && <SubjectPaymentDialog mode={dialog} subject={subject} onClose={() => setDialog(undefined)} />}
      {open && <PaymentDrawer payment={payments?.find((p) => p.id === open.id) ?? open} onClose={() => setOpen(undefined)} />}
    </section>
  )
}
