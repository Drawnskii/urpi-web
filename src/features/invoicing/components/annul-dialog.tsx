import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Textarea } from '@/shared/components/ui/textarea'
import { formatDateTime, formatShortDate } from '@/shared/lib'

import { useConfirmAnnulment } from '../api/invoicing-mutations'
import { DOCUMENT_LABELS, SRI_ANSWERS, type AdminInvoice } from '../model/invoicing'

// Annulling is done by hand in SRI en línea: this shows what its form asks, then takes the SRI's word that it is done
export function AnnulDialog({ invoice, onClose }: { invoice: AdminInvoice; onClose: () => void }) {
  const [note, setNote] = useState('')
  const confirm = useConfirmAnnulment()
  const answer = confirm.data && !confirm.data.annulled ? confirm.data.state : undefined

  function submit() {
    confirm.mutate(
      { invoiceId: invoice.invoice_id, note: note.trim() || null },
      { onSuccess: ({ annulled }) => annulled && onClose() },
    )
  }

  const asked = {
    'Tipo de comprobante': DOCUMENT_LABELS[invoice.document_type],
    'Fecha de autorización': invoice.authorized_at ? formatDateTime(invoice.authorized_at) : '—',
    'Clave de acceso': invoice.access_key,
    'Número de autorización': invoice.access_key,
    'Identificación del receptor': invoice.buyer.identification,
    'Correo del receptor': invoice.buyer.email ?? '—',
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !confirm.isPending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogView
          title={`Annul ${invoice.number}`}
          description={
            <>
              <span>In SRI en línea, open Facturación electrónica, then Anulación, and give it this:</span>
              <span>
                {/* The day alone: read at local midnight, not UTC's */}
                {invoice.annul_until
                  ? `It can be annulled until ${formatShortDate(`${invoice.annul_until}T00:00:00`)}.`
                  : 'The time to annul it has passed: issue a credit note. Continue only if you annulled it in time.'}
                {invoice.document_type === 'CREDIT_NOTE' && ' The buyer has 5 working days to accept.'}
              </span>
            </>
          }
          onCancel={onClose}
          error={confirm.error?.message}
          submit={{ label: 'I annulled it', pendingLabel: 'Asking the SRI…', isPending: confirm.isPending, onSubmit: submit }}
        >
          <dl className="flex flex-col gap-2 text-body-sm">
            {Object.entries(asked).map(([term, value]) => (
              <div key={term}>
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="break-all select-all">{value}</dd>
              </div>
            ))}
          </dl>
          {answer && (
            <p role="alert" className="text-body-sm text-destructive">
              The SRI says {SRI_ANSWERS[answer]}, so it isn’t marked as annulled.
              {answer === 'UNKNOWN' && ' Write below what you saw in SRI en línea and confirm again.'}
            </p>
          )}
          <FormField id="annul-note" label="Note" hint="Needed only when the SRI’s lookup can no longer say">
            <Textarea
              id="annul-note"
              aria-describedby="annul-note-note"
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
