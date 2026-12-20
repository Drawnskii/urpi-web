import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Pager } from '@/shared/components/pager'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatDateTime } from '@/shared/lib'

import { platformQueries } from '../api/platform-queries'
import { ACTION_LABELS, AUDIT_PAGE_SIZE, describeChange } from '../model/platform'
import { AdminLink } from './admin-link'

// What Urpi's staff did, newest first
export function AuditLogTable() {
  const [page, setPage] = useState(1)
  const { data: found, isPending, isError } = useQuery(platformQueries.auditLog(page))
  const { data: tenants } = useQuery(platformQueries.tenants()) // the log names a business by id
  const names = new Map(tenants?.map((tenant) => [tenant.tenant_id, tenant.name]))

  if (isPending) return <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The log could not be loaded. Try again.
      </p>
    )
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Who</TableHead>
              <TableHead>What</TableHead>
              <TableHead>Business</TableHead>
              <TableHead>Changed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {found.slice(0, AUDIT_PAGE_SIZE).map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>
                  <time dateTime={entry.created_at}>{formatDateTime(entry.created_at)}</time>
                </TableCell>
                <TableCell>{entry.actor}</TableCell>
                <TableCell>{ACTION_LABELS[entry.action]}</TableCell>
                <TableCell>
                  {entry.tenant_id ? (
                    <AdminLink href={`/tenants/${entry.tenant_id}`} className="underline-offset-4 hover:underline">
                      {names.get(entry.tenant_id) ?? entry.tenant_id}
                    </AdminLink>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="whitespace-normal">
                  {describeChange(entry.before, entry.after).map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager page={page} hasNext={found.length > AUDIT_PAGE_SIZE} onPageChange={setPage} />
    </>
  )
}
