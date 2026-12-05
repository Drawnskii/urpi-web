import { Link } from '@tanstack/react-router'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatListTime } from '@/shared/lib'

import { clientLabel, type Client } from '../model/client'

interface ClientsTableProps {
  clients: Client[]
  lastContactAt: (clientId: string) => string | undefined // from their newest chat; none: they never wrote
  openDeals: (clientId: string) => number | undefined // none: not known yet
  page: number
  hasNext: boolean
  isFetching: boolean
  onPageChange: (page: number) => void
}

// A page of clients by name. What the chats and the deals know of them comes from the page, which owns those features
export function ClientsTable({
  clients,
  lastContactAt,
  openDeals,
  page,
  hasNext,
  isFetching,
  onPageChange,
}: ClientsTableProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-lg border" aria-busy={isFetching}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead className="hidden md:table-cell">Tags</TableHead>
              <TableHead>Last contact</TableHead>
              <TableHead className="text-right">Open deals</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => {
              const last = lastContactAt(client.id)
              return (
                <TableRow key={client.id}>
                  <TableCell>
                    <Link
                      to="/clients/$clientId"
                      params={{ clientId: client.id }}
                      className="font-medium underline-offset-2 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {clientLabel(client)}
                    </Link>
                    <p className="text-body-sm text-muted-foreground tabular-nums">
                      {client.display_name && `${client.phone_number} · `}
                      {client.source === 'MANUAL' ? 'Added by hand' : 'Wrote first'}
                    </p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {client.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {last ? <time dateTime={last}>{formatListTime(last)}</time> : <span className="text-muted-foreground">Never wrote</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{openDeals(client.id) ?? ''}</TableCell>
                </TableRow>
              )
            })}
            {clients.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  No clients match.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between gap-3 text-body-sm text-muted-foreground">
        <p aria-live="polite">Page {page}</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            Previous
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
