import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { clientLabel } from '../model/appointment-status'
import { ORDER_REASON_MAX_LENGTH, type ListedOrder } from '../model/booking'

// The two moves that ask why
export type ReasonedMove = 'REJECTED' | 'CANCELLED'

interface OrderReasonDialogProps {
  order: ListedOrder
  move: ReasonedMove
  isPending: boolean
  error?: string
  onSubmit: (reason: string) => void
  onClose: () => void
}

const COPY = {
  REJECTED: { title: t('Reject the order?'), submit: t('Reject order'), pending: t('Rejecting…') },
  CANCELLED: { title: t('Cancel the order?'), submit: t('Cancel order'), pending: t('Cancelling…') },
}

// The business rejects or cancels an order, always saying why: the reason stays in its history. The client isn't
// messaged by it: the member tells them in the chat
export function OrderReasonDialog({ order, move, isPending, error, onSubmit, onClose }: OrderReasonDialogProps) {
  const [reason, setReason] = useState('')
  const [formError, setFormError] = useState<string>()
  const copy = COPY[move]

  function handleSubmit() {
    if (!reason.trim()) return setFormError(t('Say why'))
    setFormError(undefined)
    onSubmit(reason.trim())
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title={copy.title}
          description={t('{order_number} from {clientLabel}. They are not messaged: tell them in the chat.', { order_number: order.order_number, clientLabel: clientLabel(order) })}
          onCancel={onClose}
          cancelLabel={t('Keep it')}
          error={formError ?? error}
          submit={{
            label: copy.submit,
            pendingLabel: copy.pending,
            isPending,
            destructive: true,
            onSubmit: handleSubmit,
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="order-reason">{t('Why')}</Label>
            <Textarea
              id="order-reason"
              value={reason}
              maxLength={ORDER_REASON_MAX_LENGTH}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
