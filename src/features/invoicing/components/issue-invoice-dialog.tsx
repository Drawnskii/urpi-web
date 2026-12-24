import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { BuyerFields, buyerInput, checkBuyer, emptyBuyer, type BillingDetails, type BuyerErrors } from '@/features/billing'
import { DialogView } from '@/shared/components/dialog-view'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { formatMoney } from '@/shared/lib'

import { invoicingApi } from '../api/invoicing-api'
import { useDownload, useIssueInvoice } from '../api/invoicing-mutations'
import { invoicingQueries } from '../api/invoicing-queries'
import { PAYMENT_FORMS, type ManualInvoiceInput, type PaymentForm, type Uninvoiced } from '../model/invoicing'
import { checkLines, lineInputs, newLine } from '../model/lines'
import { InvoiceLines } from './invoice-lines'

const NO_BUSINESS = 'none'

interface IssueInvoiceDialogProps {
  charge?: Uninvoiced // the payment it is for; without one, staff say what was sold
  businesses: Map<string, string> // name by id
  ivaRate: number
  paymentForm: PaymentForm
  onClose: () => void
}

// An invoice by hand: who it is for, how it was paid and what was sold. Dated today and sent at once
export function IssueInvoiceDialog({ charge, businesses, ivaRate, paymentForm, onClose }: IssueInvoiceDialogProps) {
  const [tenantId, setTenantId] = useState(charge?.tenant_id ?? NO_BUSINESS)
  const [typed, setTyped] = useState<BillingDetails>() // until then, the business's tax data
  const [errors, setErrors] = useState<BuyerErrors>({})
  const [payment, setPayment] = useState(paymentForm)
  const [lines, setLines] = useState(() => [newLine(ivaRate)])
  const [problem, setProblem] = useState<string>()
  const { data: taxData } = useQuery({ ...invoicingQueries.taxData(tenantId), enabled: tenantId !== NO_BUSINESS })
  const issue = useIssueInvoice()
  const preview = useDownload()
  const buyer = typed ?? taxData ?? emptyBuyer

  // Nothing while something is wrong, which is shown
  function input(): ManualInvoiceInput | undefined {
    const found = checkBuyer(buyer)
    const wrong = charge ? undefined : checkLines(lines)
    setErrors(found)
    setProblem(wrong)
    if (wrong || Object.keys(found).length > 0) return undefined
    return {
      buyer: buyerInput(buyer),
      payment_form: payment,
      lines: charge ? [] : lineInputs(lines),
      tenant_id: tenantId === NO_BUSINESS ? null : tenantId,
      charge_id: charge?.charge_id ?? null,
    }
  }

  function submit() {
    const invoice = input()
    if (invoice) issue.mutate(invoice, { onSuccess: onClose })
  }

  function seeRide() {
    const invoice = input()
    if (invoice) preview.mutate({ file: () => invoicingApi.preview(invoice), name: 'preview.pdf' })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !issue.isPending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogView
          title="Issue an invoice"
          description={
            charge
              ? `For the payment of ${formatMoney(charge.amount, 'USD')}, IVA included. It is dated today and sent to the SRI at once.`
              : 'It is dated today and sent to the SRI at once. Consumidor final takes up to $50.'
          }
          onCancel={onClose}
          error={problem ?? issue.error?.message ?? preview.error?.message}
          submit={{ label: 'Issue and send', pendingLabel: 'Issuing…', isPending: issue.isPending, onSubmit: submit }}
        >
          {!charge && (
            <LabelledSelect
              id="issue-business"
              label="Business"
              className="w-full"
              value={tenantId}
              options={{ [NO_BUSINESS]: 'Not one of them', ...Object.fromEntries(businesses) }}
              onChange={(picked) => {
                setTenantId(picked)
                setTyped(undefined)
              }}
            />
          )}
          <BuyerFields id="issue" buyer={buyer} errors={errors} onChange={setTyped} />
          <LabelledSelect id="issue-payment" label="Paid by" className="w-full" value={payment} options={PAYMENT_FORMS} onChange={setPayment} />
          {!charge && <InvoiceLines lines={lines} ivaRate={ivaRate} onChange={setLines} />}
          <Button type="button" variant="outline" disabled={preview.isPending} onClick={seeRide}>
            {preview.isPending ? 'Drawing…' : 'See the RIDE first'}
          </Button>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
