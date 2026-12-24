import { useQuery } from '@tanstack/react-query'

import { StatCard } from '@/features/stats'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatCost, formatCount, formatMoney } from '@/shared/lib'

import { platformQueries } from '../api/platform-queries'
import { formatBytes, PLATFORM_DEFINITIONS } from '../model/platform-stats'
import { TYPE_LABELS } from '../model/tenants'
import { AdminLink } from './admin-link'

// What each business costs this month and what is left of the plan's price after it: the dearest first, and flagged
// when AI and storage cost more than the worst case the unit economics assumed
export function CostNumbers() {
  const { data: costs, isPending, isError } = useQuery(platformQueries.costs())

  if (isPending) return <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The costs could not be loaded. Try again.
      </p>
    )
  }

  const { reference_plan: plan } = costs

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="AI cost this month" help={PLATFORM_DEFINITIONS.costMonth} value={formatCost(costs.ai_cost_usd)} />
        <StatCard label="Stored files" help={PLATFORM_DEFINITIONS.costMonth} value={formatBytes(costs.storage_bytes)} />
        <StatCard
          label="Businesses above the limit"
          help={`AI and storage above ${formatMoney(plan.cost_alert_usd, 'USD')} a month: the worst case the unit economics assumed.`}
          value={formatCount(costs.above_alert)}
        />
      </div>
      {costs.tenants.length === 0 ? (
        <p className="text-muted-foreground">There are no businesses yet.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">AI</TableHead>
                <TableHead className="text-right">Storage</TableHead>
                <TableHead className="text-right">Margin</TableHead>
                <TableHead>Flag</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costs.tenants.map((tenant) => (
                <TableRow key={tenant.tenant_id}>
                  <TableCell>
                    <AdminLink href={`/tenants/${tenant.tenant_id}`} className="font-medium underline-offset-4 hover:underline">
                      {tenant.name}
                    </AdminLink>
                    <span className="block text-body-sm text-muted-foreground">
                      {TYPE_LABELS[tenant.business_type]}
                      {tenant.suspended && ' · Suspended'}
                    </span>
                  </TableCell>
                  <TableCell>{tenant.plan ?? '—'}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCost(tenant.ai_cost_usd)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatBytes(tenant.storage_bytes)}
                    <span className="block text-body-sm text-muted-foreground">{formatCost(tenant.storage_cost_usd)}</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(tenant.margin_usd, 'USD')}</TableCell>
                  <TableCell>{tenant.above_alert && <Badge variant="destructive">Costs a lot</Badge>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="text-body-sm text-muted-foreground">
        This month so far (UTC). {PLATFORM_DEFINITIONS.margin} A business with no plan counts as the cheapest on sale:{' '}
        {formatMoney(plan.price_usd, 'USD')} a month, {formatMoney(plan.net_usd, 'USD')} without IVA, less a{' '}
        {formatMoney(plan.payment_fee_usd, 'USD')} payment fee.
      </p>
    </div>
  )
}
