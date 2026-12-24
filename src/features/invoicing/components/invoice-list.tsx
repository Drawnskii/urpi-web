import { useQuery } from '@tanstack/react-query'
import { DownloadIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { navigate, platformQueries, useAdminLocation } from '@/features/platform'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatMoney, formatShortDate } from '@/shared/lib'

import { invoicingApi } from '../api/invoicing-api'
import { useDownload } from '../api/invoicing-mutations'
import { invoicingQueries } from '../api/invoicing-queries'
import { age, ENVIRONMENTS, STATUS_LABELS, type AdminInvoice, type InvoiceList as Listed, type Uninvoiced } from '../model/invoicing'
import { invoiceSearch, monthOptions } from '../model/search'
import { AnnulDialog } from './annul-dialog'
import { DiscardInvoiceDialog, EmailInvoiceDialog, FixInvoiceDialog } from './correction-dialogs'
import { CreditNoteDialog } from './credit-note-dialog'
import { InvoiceTable, type InvoiceAction } from './invoice-table'
import { IssueInvoiceDialog } from './issue-invoice-dialog'

type OpenDialog = { kind: 'issue'; charge?: Uninvoiced } | { kind: InvoiceAction; invoice: AdminInvoice }

const DIALOGS = {
  email: EmailInvoiceDialog,
  fix: FixInvoiceDialog,
  discard: DiscardInvoiceDialog,
  credit: CreditNoteDialog,
  annul: AnnulDialog,
}

// Every business's facturas and notas de crédito: filtered in the address, with the month's totals, the payments
// still without one, and what staff can do with each
export function InvoiceList() {
  const { searchParams } = useAdminLocation()
  const search = invoiceSearch(searchParams)
  const { data, error } = useQuery(invoicingQueries.list(search))
  const { data: setup } = useQuery(invoicingQueries.setup())
  const { data: tenants } = useQuery(platformQueries.tenants()) // an invoice names a business by id
  const businesses = new Map(tenants?.map((tenant) => [tenant.tenant_id, tenant.name]))
  const [dialog, setDialog] = useState<OpenDialog>()
  const download = useDownload()
  const close = () => setDialog(undefined)

  function filter(name: string, value: string) {
    const next = new URLSearchParams(searchParams)
    next.set(name, value)
    if (value === 'all' && name !== 'month') next.delete(name)
    navigate(`/invoicing?${next}`, { replace: true })
  }

  const save = (file: () => Promise<Blob>, name: string) => download.mutate({ file, name })
  const exportAs = (kind: 'csv' | 'zip') =>
    save(() => invoicingApi.exportFile(kind, search), `invoices-${search.month ?? 'all'}.${kind}`)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <LabelledSelect id="invoice-month" label="Month" value={search.month ?? 'all'} options={monthOptions()} onChange={(value) => filter('month', value)} />
          <LabelledSelect
            id="invoice-status"
            label="Status"
            value={search.status ?? 'all'}
            options={{ all: 'Any', ...STATUS_LABELS }}
            onChange={(value) => filter('status', value)}
          />
          <LabelledSelect
            id="invoice-business"
            label="Business"
            value={search.tenant_id ?? 'all'}
            options={{ all: 'Every business', ...Object.fromEntries(businesses) }}
            onChange={(value) => filter('business', value)}
          />
          <LabelledSelect
            id="invoice-environment"
            label="SRI"
            className="w-36"
            value={String(search.environment ?? data?.environment ?? '') as keyof typeof ENVIRONMENTS}
            options={ENVIRONMENTS}
            onChange={(value) => filter('environment', value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={download.isPending} onClick={() => exportAs('csv')}>
            <DownloadIcon aria-hidden="true" />
            CSV
          </Button>
          <Button type="button" variant="outline" disabled={download.isPending} onClick={() => exportAs('zip')}>
            <DownloadIcon aria-hidden="true" />
            XML files
          </Button>
          <Button type="button" onClick={() => setDialog({ kind: 'issue' })}>
            <PlusIcon aria-hidden="true" />
            Issue invoice
          </Button>
        </div>
      </div>
      {(error ?? download.error) && (
        <p role="alert" className="text-body-sm text-destructive">
          {(error ?? download.error)?.message}
        </p>
      )}
      {!data && !error && <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />}
      {data && (
        <>
          <Totals list={data} />
          {data.uninvoiced.length > 0 && (
            <section aria-labelledby="uninvoiced-title" className="flex flex-col gap-2 rounded-xl border bg-card p-4">
              <h2 id="uninvoiced-title" className="text-h4">
                Paid, with no invoice
              </h2>
              <ul className="flex flex-col gap-2 text-body-sm">
                {data.uninvoiced.map((charge) => (
                  <li key={charge.charge_id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {businesses.get(charge.tenant_id) ?? charge.tenant_id} · {formatMoney(charge.amount, 'USD')} · paid{' '}
                      <time dateTime={charge.paid_at}>{formatShortDate(charge.paid_at)}</time> · waiting {age(charge.paid_at)}
                    </span>
                    <Button type="button" variant="outline" size="sm" onClick={() => setDialog({ kind: 'issue', charge })}>
                      Issue
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {data.invoices.length === 0 ? (
            <p className="text-body-sm text-muted-foreground">No invoices match.</p>
          ) : (
            <InvoiceTable
              invoices={data.invoices}
              businesses={businesses}
              onAction={(kind, invoice) => setDialog({ kind, invoice })}
              onDownload={save}
            />
          )}
        </>
      )}
      {dialog?.kind === 'issue' && (
        <IssueInvoiceDialog
          charge={dialog.charge}
          businesses={businesses}
          ivaRate={setup?.iva_rate ?? 15}
          paymentForm={setup?.payment_form ?? '20'}
          onClose={close}
        />
      )}
      {dialog && dialog.kind !== 'issue' && <Chosen dialog={dialog} onClose={close} />}
    </div>
  )
}

function Chosen({ dialog, onClose }: { dialog: Exclude<OpenDialog, { kind: 'issue' }>; onClose: () => void }) {
  const Dialog = DIALOGS[dialog.kind]
  return <Dialog invoice={dialog.invoice} onClose={onClose} />
}

// What the facturas and notas de crédito listed add up to, by IVA rate: the declaration's numbers
function Totals({ list: { totals, annulled_total } }: { list: Listed }) {
  if (totals.length === 0 && Number(annulled_total) === 0) return null
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2 text-body-sm">
      {totals.flatMap(({ iva_rate, base, vat }) =>
        [
          [`Base at ${iva_rate}%`, base],
          [`IVA at ${iva_rate}%`, vat],
        ].map(([term, amount]) => <Total key={term} term={term} amount={amount} />),
      )}
      <Total term="Annulled" amount={annulled_total} />
    </dl>
  )
}

function Total({ term, amount }: { term: string; amount: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="text-h4 tabular-nums">{formatMoney(amount, 'USD')}</dd>
    </div>
  )
}
