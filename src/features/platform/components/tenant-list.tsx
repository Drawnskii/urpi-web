import { useQuery } from '@tanstack/react-query'

import { BUSINESS_TYPES, type BusinessType } from '@/features/tenants'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { SearchInput } from '@/shared/components/search-input'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatCost, formatCount, formatListTime } from '@/shared/lib'

import { platformQueries } from '../api/platform-queries'
import { useAdminLocation } from '../hooks/use-admin-location'
import { navigate } from '../model/location'
import {
  CONNECTION_LABELS,
  filtersToSearch,
  filterTenants,
  healthFlags,
  parseFilters,
  type TenantFilters,
} from '../model/tenants'
import { AdminLink } from './admin-link'

const ALL = 'ALL' // a select's "no filter"
const TYPE_LABELS = Object.fromEntries(BUSINESS_TYPES.map(({ value, label }) => [value, label])) as Record<BusinessType, string>
const SHOW_LABELS = { [ALL]: 'All', attention: 'Need attention', suspended: 'Suspended' }

// Every business with how it is doing: search and filters (kept in the address), and a link to each one's page
export function TenantList() {
  const { searchParams } = useAdminLocation()
  const filters = parseFilters(searchParams)
  const { data: tenants, isPending, isError } = useQuery(platformQueries.tenants())

  function change(changed: Partial<Record<keyof TenantFilters, string>>) {
    const next = Object.fromEntries(Object.entries({ ...filters, ...changed }).filter(([, value]) => value !== ALL))
    navigate(`/${filtersToSearch(next)}`, { replace: true })
  }

  if (isPending) return <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The businesses could not be loaded. Try again.
      </p>
    )
  }

  const shown = filterTenants(tenants, filters)

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <SearchInput aria-label="Search by name" placeholder="Search by name" value={filters.q ?? ''} onCommit={(q) => change({ q })} />
        <LabelledSelect id="filter-type" label="Type" value={filters.type ?? ALL} options={{ [ALL]: 'All', ...TYPE_LABELS }} onChange={(type) => change({ type })} />
        <LabelledSelect id="filter-connection" label="WhatsApp" value={filters.connection ?? ALL} options={{ [ALL]: 'All', ...CONNECTION_LABELS }} onChange={(connection) => change({ connection })} />
        <LabelledSelect id="filter-show" label="Show" value={filters.show ?? ALL} options={SHOW_LABELS} onChange={(show) => change({ show })} />
      </div>
      {shown.length === 0 ? (
        <p className="text-muted-foreground">No business matches.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead className="text-right">Agent messages</TableHead>
                <TableHead className="text-right">AI cost</TableHead>
                <TableHead>Last activity</TableHead>
                <TableHead>Attention</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((tenant) => (
                <TableRow key={tenant.tenant_id}>
                  <TableCell>
                    <AdminLink href={`/tenants/${tenant.tenant_id}`} className="font-medium underline-offset-4 hover:underline">
                      {tenant.name}
                    </AdminLink>
                    <span className="block text-body-sm text-muted-foreground">{TYPE_LABELS[tenant.business_type]}</span>
                  </TableCell>
                  <TableCell>{CONNECTION_LABELS[tenant.connection?.status ?? 'NONE']}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(tenant.agent_messages)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCost(tenant.ai_cost_usd)}</TableCell>
                  <TableCell>{tenant.last_activity_at ? formatListTime(tenant.last_activity_at) : '—'}</TableCell>
                  <TableCell className="whitespace-normal">
                    <ul className="flex-row flex-wrap gap-1">
                      {healthFlags(tenant).map((flag) => (
                        <li key={flag}>
                          <Badge variant="destructive">{flag}</Badge>
                        </li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="text-body-sm text-muted-foreground">Messages and cost are of this month (UTC).</p>
    </>
  )
}
