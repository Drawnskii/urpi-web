import { useSuspenseQuery } from '@tanstack/react-query'

import { Badge } from '@/shared/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatMoney, formatShortDate } from '@/shared/lib'

import { billingQueries } from '../api/billing-queries'
import type { Charge } from '../model/entitlements'

const CHARGE_LABELS = { PENDING: 'Not finished', APPROVED: 'Paid', FAILED: 'Failed' } satisfies Record<
  Charge['status'],
  string
>

export function ChargeHistory() {
  const { data: charges } = useSuspenseQuery(billingQueries.charges())
  if (charges.length === 0) return null

  return (
    <section aria-label="Payments" className="flex w-full flex-col gap-2">
      <h2>Payments</h2>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">Paid until</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {charges.map((charge) => (
              <TableRow key={charge.charge_id}>
                <TableCell>
                  <time dateTime={charge.created_at}>{formatShortDate(charge.created_at)}</time>
                </TableCell>
                <TableCell className="tabular-nums">{formatMoney(charge.amount, charge.currency)}</TableCell>
                <TableCell>
                  <Badge variant={charge.status === 'FAILED' ? 'destructive' : 'secondary'}>
                    {CHARGE_LABELS[charge.status]}
                  </Badge>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  {charge.period_end && <time dateTime={charge.period_end}>{formatShortDate(charge.period_end)}</time>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
