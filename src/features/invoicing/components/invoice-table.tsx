import { MoreHorizontalIcon } from 'lucide-react'

import { AdminLink } from '@/features/platform'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatMoney, formatShortDate } from '@/shared/lib'

import { invoicingApi } from '../api/invoicing-api'
import { DOCUMENT_LABELS, invoiceActions, STATUS_LABELS, type AdminInvoice } from '../model/invoicing'

export type InvoiceAction = 'email' | 'fix' | 'discard' | 'credit' | 'annul'

interface InvoiceTableProps {
  invoices: AdminInvoice[]
  businesses: Map<string, string> // name by id
  onAction: (kind: InvoiceAction, invoice: AdminInvoice) => void
  onDownload: (file: () => Promise<Blob>, name: string) => void
}

export function InvoiceTable({ invoices, businesses, onAction, onDownload }: InvoiceTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Issued</TableHead>
            <TableHead>Number</TableHead>
            <TableHead>Buyer</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>SRI</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.invoice_id}>
              <TableCell>
                <time dateTime={invoice.issued_at}>{formatShortDate(invoice.issued_at)}</time>
              </TableCell>
              <TableCell>
                <span className="block tabular-nums">{invoice.number}</span>
                {invoice.document_type === 'CREDIT_NOTE' && (
                  <span className="block text-muted-foreground">
                    {DOCUMENT_LABELS.CREDIT_NOTE} of {invoice.modified_number}
                  </span>
                )}
              </TableCell>
              <TableCell className="whitespace-normal">
                <span className="block">{invoice.buyer.name}</span>
                {invoice.tenant_id && (
                  <AdminLink href={`/tenants/${invoice.tenant_id}`} className="text-muted-foreground underline-offset-4 hover:underline">
                    {businesses.get(invoice.tenant_id) ?? invoice.tenant_id}
                  </AdminLink>
                )}
              </TableCell>
              <TableCell className="tabular-nums">{formatMoney(invoice.total, 'USD')}</TableCell>
              <TableCell className="max-w-72 whitespace-normal">
                <Badge variant={invoice.status === 'REJECTED' ? 'destructive' : 'secondary'}>{STATUS_LABELS[invoice.status]}</Badge>
                {invoice.messages.map((message) => (
                  <span key={message} className="block text-muted-foreground">
                    {message}
                  </span>
                ))}
                {invoice.annulment_note && <span className="block text-muted-foreground">{invoice.annulment_note}</span>}
              </TableCell>
              <TableCell>
                <Actions invoice={invoice} onAction={onAction} onDownload={onDownload} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function Actions({
  invoice,
  onAction,
  onDownload,
}: { invoice: AdminInvoice } & Pick<InvoiceTableProps, 'onAction' | 'onDownload'>) {
  const can = invoiceActions(invoice)
  const offered: [isOffered: boolean, label: string, act: () => void][] = [
    [true, 'Download XML', () => onDownload(() => invoicingApi.xml(invoice.invoice_id), `${invoice.number}.xml`)],
    [can.ride, 'Download RIDE', () => onDownload(() => invoicingApi.ride(invoice.invoice_id), `${invoice.number}.pdf`)],
    [can.email, 'Email it…', () => onAction('email', invoice)],
    [can.fix, 'Fix and send again…', () => onAction('fix', invoice)],
    [can.fix, 'Discard…', () => onAction('discard', invoice)],
    [can.creditNote, 'Credit note…', () => onAction('credit', invoice)],
    [can.annul, 'Annul…', () => onAction('annul', invoice)],
  ]

  return (
    // Not modal: an item opens a dialog, which must be left able to take the focus
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Actions for ${invoice.number}`}>
          <MoreHorizontalIcon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {offered.map(
          ([isOffered, label, act]) =>
            isOffered && (
              <DropdownMenuItem key={label} onSelect={act}>
                {label}
              </DropdownMenuItem>
            ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
