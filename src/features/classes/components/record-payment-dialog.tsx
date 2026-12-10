import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { formatMoney, normalizeAmount } from '@/shared/lib'

import { useRecordPayment } from '../api/classes-mutations'
import type { Enrollment } from '../model/classes'

interface RecordPaymentDialogProps {
  enrollment: Enrollment
  onRecorded: (enrollment: Enrollment) => void
  onClose: () => void
}

// What the client has paid in all, by hand (a transfer, cash): the payment status follows the amount
export function RecordPaymentDialog({ enrollment, onRecorded, onClose }: RecordPaymentDialogProps) {
  const id = useId()
  const [amount, setAmount] = useState(enrollment.amount_paid)
  const [formError, setFormError] = useState<string>()
  const record = useRecordPayment()

  function handleSubmit() {
    const paid = normalizeAmount(amount)
    if (!/^\d+(\.\d{1,2})?$/.test(paid)) return setFormError('Write the amount as a number, like 45 or 45.50')
    if (Number(paid) > Number(enrollment.total)) {
      return setFormError(`It costs ${formatMoney(enrollment.total, enrollment.currency)}: that is more`)
    }
    setFormError(undefined)
    record.mutate(
      { enrollmentId: enrollment.id, amountPaid: paid },
      {
        onSuccess: (recorded) => {
          toast.success('Payment recorded')
          onRecorded(recorded)
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Record a payment"
          description={`The whole enrollment costs ${formatMoney(enrollment.total, enrollment.currency)}. Write what the client has paid in all, not just this payment.`}
          onCancel={onClose}
          error={formError}
          submit={{ label: 'Save', pendingLabel: 'Saving…', isPending: record.isPending, onSubmit: handleSubmit }}
        >
          <FormField id={`${id}-amount`} label={`Paid so far (${enrollment.currency})`}>
            <Input
              id={`${id}-amount`}
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
