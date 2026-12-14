import { Badge } from '@/shared/components/ui/badge'
import { formatDateTime } from '@/shared/lib'

import {
  clientLabel,
  owedLabel,
  PAYMENT_STATUS_LABELS,
  paymentStatusVariant,
  SUBJECT_KIND_LABELS,
  warningsOf,
  type Payment,
} from '../model/payments'

interface PaymentsListProps {
  payments: Payment[]
  emptyText: string
  onOpen: (payment: Payment) => void
}

// The payments as cards, in the order the backend gives them: those to confirm oldest first. A card with something to
// look at twice says so
export function PaymentsList({ payments, emptyText, onOpen }: PaymentsListProps) {
  if (payments.length === 0) return <p className="text-body-sm text-muted-foreground">{emptyText}</p>

  return (
    <ul className="flex flex-col gap-2">
      {payments.map((payment) => {
        const warnings = warningsOf(payment)
        return (
          <li key={payment.id}>
            <button
              type="button"
              onClick={() => onOpen(payment)}
              className="flex w-full flex-col gap-1 rounded-lg border p-3 text-left outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate font-medium">
                  {clientLabel(payment)} · {payment.label}
                </span>
                <span className="font-medium">{owedLabel(payment)}</span>
                <Badge variant={paymentStatusVariant(payment.status)}>{PAYMENT_STATUS_LABELS[payment.status]}</Badge>
              </span>
              <span className="text-body-sm text-muted-foreground">
                {SUBJECT_KIND_LABELS[payment.subject_kind]} ·{' '}
                {payment.received_at ? (
                  <>
                    receipt <time dateTime={payment.received_at}>{formatDateTime(payment.received_at)}</time>
                  </>
                ) : (
                  <>
                    pay before <time dateTime={payment.due_at}>{formatDateTime(payment.due_at)}</time>
                  </>
                )}
              </span>
              {warnings.length > 0 && <span className="text-body-sm text-destructive">{warnings.join(' · ')}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
