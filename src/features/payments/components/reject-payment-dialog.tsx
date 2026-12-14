import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'

import { clientLabel, PAYMENT_REASON_MAX_LENGTH, type Payment } from '../model/payments'

interface RejectPaymentDialogProps {
  payment: Payment
  isPending: boolean
  error?: string
  onSubmit: (reason: string) => void
  onClose: () => void
}

// A member rejects a receipt, always saying why: the client is told it and asked to pay again
export function RejectPaymentDialog({ payment, isPending, error, onSubmit, onClose }: RejectPaymentDialogProps) {
  const [reason, setReason] = useState('')
  const [formError, setFormError] = useState<string>()

  function handleSubmit() {
    if (!reason.trim()) return setFormError('Say why: the client reads it')
    setFormError(undefined)
    onSubmit(reason.trim())
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Reject the receipt?"
          description={`${clientLabel(payment)} is told why, and has the same time to pay again.`}
          onCancel={onClose}
          cancelLabel="Keep it"
          error={formError ?? error}
          submit={{ label: 'Reject', pendingLabel: 'Rejecting…', isPending, destructive: true, onSubmit: handleSubmit }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-reason">Why</Label>
            <Textarea
              id="reject-reason"
              value={reason}
              maxLength={PAYMENT_REASON_MAX_LENGTH}
              placeholder="The amount is half of what is owed"
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
