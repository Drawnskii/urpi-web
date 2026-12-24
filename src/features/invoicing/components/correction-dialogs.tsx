import { useState } from 'react'

import { BuyerFields, buyerInput, checkBuyer, emptyBuyer, type BuyerErrors } from '@/features/billing'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { AlertDialog, AlertDialogContent } from '@/shared/components/ui/alert-dialog'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'

import { useDiscardInvoice, useResendInvoice, useRetryInvoice } from '../api/invoicing-mutations'
import type { AdminInvoice } from '../model/invoicing'

interface InvoiceDialogProps {
  invoice: AdminInvoice
  onClose: () => void
}

export function EmailInvoiceDialog({ invoice, onClose }: InvoiceDialogProps) {
  const [to, setTo] = useState(invoice.buyer.email ?? '')
  const [problem, setProblem] = useState<string>()
  const resend = useResendInvoice()

  function submit() {
    const wrong = to.trim()
      ? checkBuyer({ ...emptyBuyer, id_type: 'FINAL_CONSUMER', email: to }).email
      : 'Type an email address'
    setProblem(wrong)
    if (!wrong) resend.mutate({ invoiceId: invoice.invoice_id, to: to.trim() }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !resend.isPending && onClose()}>
      <DialogContent>
        <DialogView
          title={`Email ${invoice.number}`}
          description="Its XML and RIDE, to the buyer or to another address."
          onCancel={onClose}
          error={resend.error?.message}
          submit={{ label: 'Send', pendingLabel: 'Sending…', isPending: resend.isPending, onSubmit: submit }}
        >
          <FormField id="resend-to" label="To" error={problem}>
            <Input id="resend-to" type="email" aria-invalid={Boolean(problem)} value={to} onChange={(event) => setTo(event.target.value)} />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}

// A refused one, sent again with the buyer put right: the same number and access key
export function FixInvoiceDialog({ invoice, onClose }: InvoiceDialogProps) {
  const [buyer, setBuyer] = useState(invoice.buyer)
  const [errors, setErrors] = useState<BuyerErrors>({})
  const retry = useRetryInvoice()

  function submit() {
    const found = checkBuyer(buyer)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    retry.mutate({ invoiceId: invoice.invoice_id, buyer: buyerInput(buyer) }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !retry.isPending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogView
          title={`Fix ${invoice.number}`}
          description={invoice.messages.join(' ') || 'The SRI refused it.'}
          onCancel={onClose}
          error={retry.error?.message}
          submit={{ label: 'Send again', pendingLabel: 'Sending…', isPending: retry.isPending, onSubmit: submit }}
        >
          <BuyerFields id="fix" buyer={buyer} errors={errors} onChange={setBuyer} />
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}

export function DiscardInvoiceDialog({ invoice, onClose }: InvoiceDialogProps) {
  const discard = useDiscardInvoice()

  return (
    <AlertDialog open onOpenChange={(open) => !open && !discard.isPending && onClose()}>
      <AlertDialogContent>
        <DialogView
          alert
          title={`Discard ${invoice.number}?`}
          description="The SRI never authorized it, so it counts for nothing. Its number isn’t used again."
          cancelLabel="Keep it"
          onCancel={onClose}
          error={discard.error?.message}
          submit={{
            label: 'Discard',
            pendingLabel: 'Discarding…',
            isPending: discard.isPending,
            destructive: true,
            onSubmit: () => discard.mutate(invoice.invoice_id, { onSuccess: onClose }),
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
