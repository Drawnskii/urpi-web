import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { normalizeAmount } from '@/shared/lib'

import { useRecordPayment, useRequestPayment } from '../api/payments-mutations'
import type { PaymentSubjectKind } from '../model/payments'

export interface PaymentSubject {
  kind: PaymentSubjectKind
  id: string
  currency?: string // none: what has no price of its own (an appointment), in the business's currency
}

interface SubjectPaymentDialogProps {
  mode: 'request' | 'record'
  subject: PaymentSubject
  onClose: () => void
}

const COPY = {
  request: {
    title: 'Ask the client to pay',
    description: 'They are told how to pay and until when. Leave the amount empty to ask for what is owed.',
    submit: 'Ask to pay',
    pending: 'Asking…',
  },
  record: {
    title: 'Record a payment',
    description: 'For cash, or a transfer you saw in your bank: it counts as paid and the client is told.',
    submit: 'Record payment',
    pending: 'Recording…',
  },
}

// A member asks a client to pay (for an amount other than the price, or for what has none), or records a payment they
// saw: the same two buttons for an order, an enrollment and an appointment
export function SubjectPaymentDialog({ mode, subject, onClose }: SubjectPaymentDialogProps) {
  const id = useId()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState(mode === 'record' ? 'Efectivo' : '')
  const [formError, setFormError] = useState<string>()
  const request = useRequestPayment()
  const record = useRecordPayment()
  const copy = COPY[mode]

  function handleSubmit() {
    const value = normalizeAmount(amount)
    if (mode === 'record' && !(Number(value) > 0)) return setFormError('The amount, above 0')
    if (value !== '' && !(Number(value) > 0)) return setFormError('The amount, above 0')
    setFormError(undefined)
    const options = {
      onSuccess: () => {
        toast.success(mode === 'request' ? 'The client was asked to pay' : 'Payment recorded')
        onClose()
      },
      onError: (error: Error) => setFormError(error.message),
    }
    if (mode === 'request') {
      request.mutate({ subject_kind: subject.kind, subject_id: subject.id, amount: value || undefined }, options)
    } else {
      record.mutate(
        { subject_kind: subject.kind, subject_id: subject.id, amount: value, method_label: method.trim() || undefined },
        options,
      )
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title={copy.title}
          description={copy.description}
          onCancel={onClose}
          error={formError}
          submit={{ label: copy.submit, pendingLabel: copy.pending, isPending: request.isPending || record.isPending, onSubmit: handleSubmit }}
        >
          <div className="flex flex-col gap-3">
            <FormField id={`${id}-amount`} label={subject.currency ? `Amount (${subject.currency})` : 'Amount'}>
              <Input id={`${id}-amount`} inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
            </FormField>
            {mode === 'record' && (
              <FormField id={`${id}-method`} label="How it was paid">
                <Input id={`${id}-method`} value={method} maxLength={100} onChange={(event) => setMethod(event.target.value)} />
              </FormField>
            )}
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
