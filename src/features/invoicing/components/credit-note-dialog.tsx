import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Textarea } from '@/shared/components/ui/textarea'
import { formatMoney } from '@/shared/lib'

import { useIssueCreditNote } from '../api/invoicing-mutations'
import type { AdminInvoice } from '../model/invoicing'
import { checkLines, lineInputs, newLine } from '../model/lines'
import { InvoiceLines } from './invoice-lines'

const SCOPES = { all: 'The whole invoice', part: 'Part of it' }

// A nota de crédito against an invoice: why, and all of it or the lines given back
export function CreditNoteDialog({ invoice, onClose }: { invoice: AdminInvoice; onClose: () => void }) {
  const ivaRate = invoice.lines[0]?.iva_rate ?? 0
  const [reason, setReason] = useState('')
  // Once something was credited, the whole invoice is more than what is left
  const isUncredited = Number(invoice.creditable) === Number(invoice.total)
  const [scope, setScope] = useState<keyof typeof SCOPES>(isUncredited ? 'all' : 'part')
  const [lines, setLines] = useState(() =>
    invoice.lines.map((line) => ({ ...newLine(line.iva_rate), ...line, iva_rate: String(line.iva_rate) })),
  )
  const [problem, setProblem] = useState<string>()
  const issue = useIssueCreditNote()

  function submit() {
    const wrong = !reason.trim() ? 'Say why' : scope === 'part' ? checkLines(lines) : undefined
    setProblem(wrong)
    if (wrong) return
    issue.mutate(
      { invoiceId: invoice.invoice_id, reason: reason.trim(), lines: scope === 'part' ? lineInputs(lines) : [] },
      { onSuccess: onClose },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !issue.isPending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogView
          title={`Credit note for ${invoice.number}`}
          description={`Only when the sale was cancelled, something was returned or a discount given. Up to ${formatMoney(invoice.creditable, 'USD')} can be credited. It returns no money and changes no subscription.`}
          onCancel={onClose}
          error={problem ?? issue.error?.message}
          submit={{ label: 'Issue and send', pendingLabel: 'Issuing…', isPending: issue.isPending, onSubmit: submit }}
        >
          <FormField id="credit-reason" label="Reason" hint="Printed on the credit note">
            <Textarea
              id="credit-reason"
              aria-describedby="credit-reason-note"
              maxLength={300}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </FormField>
          {isUncredited && (
            <LabelledSelect id="credit-scope" label="Credit" className="w-full" value={scope} options={SCOPES} onChange={setScope} />
          )}
          {scope === 'part' && <InvoiceLines lines={lines} ivaRate={ivaRate} onChange={setLines} />}
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
