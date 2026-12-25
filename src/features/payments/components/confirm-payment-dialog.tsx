import { useId, useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'
import { normalizeAmount } from '@/shared/lib'

import { clientLabel, owedLabel, type Payment } from '../model/payments'

interface ConfirmPaymentDialogProps {
  payment: Payment
  isPending: boolean
  error?: string
  onSubmit: (amount: string | undefined) => void // undefined: what was owed
  onClose: () => void
}

// A member confirms that the business has the money, the receipt looks right or not. Only then does what it paid for go
// on. The amount is what arrived, when it isn't what was owed
export function ConfirmPaymentDialog({ payment, isPending, error, onSubmit, onClose }: ConfirmPaymentDialogProps) {
  const id = useId()
  const [amount, setAmount] = useState(payment.receipt_reading?.amount ?? payment.amount_expected)
  const [formError, setFormError] = useState<string>()

  function handleSubmit() {
    const value = normalizeAmount(amount)
    if (!(Number(value) > 0)) return setFormError(t('The amount that arrived, above 0'))
    setFormError(undefined)
    onSubmit(Number(value) === Number(payment.amount_expected) ? undefined : value)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title={t('Confirm the payment?')}
          description={t('{clientLabel} owes {owedLabel} for {label}. Check the money is in your account: confirming goes on with it and tells the client.', { clientLabel: clientLabel(payment), owedLabel: owedLabel(payment), label: payment.label })}
          onCancel={onClose}
          error={formError ?? error}
          submit={{ label: t('Confirm payment'), pendingLabel: t('Confirming…'), isPending, onSubmit: handleSubmit }}
        >
          <FormField id={id} label={t('Amount that arrived ({currency})', { currency: payment.currency })} error={formError}>
            <Input
              id={id}
              inputMode="decimal"
              value={amount}
              aria-describedby={`${id}-note`}
              onChange={(event) => setAmount(event.target.value)}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
