import { useQuery } from '@tanstack/react-query'

import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'

import { platformQueries } from '../api/platform-queries'

// Urpi's own intentions and built-in tools, as the seed script left them: what the agent understands and what it can
// do for every business. Read here; the script is where they change
export function AgentCatalog() {
  const { data: catalog, isPending, isError } = useQuery(platformQueries.agentCatalog())

  if (isPending) return <Skeleton aria-hidden="true" className="h-48 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The catalog could not be loaded. Try again.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <section aria-labelledby="intentions-title" className="flex flex-col gap-2">
        <h3 id="intentions-title" className="text-h4">
          Intentions
        </h3>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Intention</TableHead>
                <TableHead>Level</TableHead>
                <TableHead className="text-right">Threshold</TableHead>
                <TableHead>Suggests</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalog.intentions.map(({ adjective, description, route, threshold, tools }) => (
                <TableRow key={adjective}>
                  <TableCell className="whitespace-normal">
                    <span className="font-medium">{adjective}</span>
                    <span className="block text-body-sm text-muted-foreground">{description}</span>
                  </TableCell>
                  <TableCell>{route.charAt(0) + route.slice(1).toLowerCase()}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(threshold)}</TableCell>
                  <TableCell className="whitespace-normal font-mono text-body-sm">{tools.join(', ') || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
      <section aria-labelledby="tools-title" className="flex flex-col gap-2">
        <h3 id="tools-title" className="text-h4">
          Tools
        </h3>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tool</TableHead>
                <TableHead>When it is used</TableHead>
                <TableHead>Rules</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalog.tools.map(({ name, description, requires_confirmation, is_always_on }) => (
                <TableRow key={name}>
                  <TableCell className="font-mono text-body-sm">{name}</TableCell>
                  <TableCell className="whitespace-normal text-body-sm">{description}</TableCell>
                  <TableCell className="whitespace-normal">
                    <ul className="flex-row flex-wrap gap-1">
                      {requires_confirmation && (
                        <li>
                          <Badge variant="secondary">Asks the client first</Badge>
                        </li>
                      )}
                      {is_always_on && (
                        <li>
                          <Badge variant="secondary">Always on</Badge>
                        </li>
                      )}
                    </ul>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}
