import { useQuery } from '@tanstack/react-query'

import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'

import { platformQueries } from '../api/platform-queries'
import { MODEL_JOB_LABELS } from '../model/config'

// Per million tokens: a price has a few digits, never a currency format that would round it away
const price = (usd: string) => `$${Number(usd)}`

// The AI models and what each costs: the settings' own (GEMINI_PRICES), shown so a bill can be checked against them
export function ModelPrices() {
  const { data: prices, isPending, isError } = useQuery(platformQueries.modelPrices())

  if (isPending) return <Skeleton aria-hidden="true" className="h-40 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The prices could not be loaded. Try again.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job</TableHead>
            <TableHead>Model</TableHead>
            <TableHead className="text-right">Input</TableHead>
            <TableHead className="text-right">Cached input</TableHead>
            <TableHead className="text-right">Output</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prices.map((each) => (
            <TableRow key={each.job}>
              <TableCell>{MODEL_JOB_LABELS[each.job] ?? each.job}</TableCell>
              <TableCell className="font-mono text-body-sm">{each.model}</TableCell>
              <TableCell className="text-right tabular-nums">{price(each.usd_per_million_input)}</TableCell>
              <TableCell className="text-right tabular-nums">{price(each.usd_per_million_cached_input)}</TableCell>
              <TableCell className="text-right tabular-nums">{price(each.usd_per_million_output)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
