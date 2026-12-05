import { useQuery, useSuspenseQuery } from '@tanstack/react-query'

import { dealQueries } from '../api/deal-queries'
import type { Deal } from '../model/deal'
import { filtersOf, type DealsSearch } from '../model/deal-filters'
import { DealsTable } from './deals-table'

interface DealsTableViewProps {
  search: DealsSearch
  onSearchChange: (next: Partial<DealsSearch>) => void
  onOpen: (deal: Deal) => void
}

// The table's page of deals. The pipeline, asked with the same filters, says how many there are in all
export function DealsTableView({ search, onSearchChange, onOpen }: DealsTableViewProps) {
  const { data: stages } = useSuspenseQuery(dealQueries.pipeline(filtersOf(search)))
  const { data: deals = [], isFetching, isError, error } = useQuery(dealQueries.table(search))
  const total = stages.reduce((sum, stage) => sum + stage.deal_count, 0)

  if (isError) {
    return (
      <p role="alert" className="text-destructive">
        {error.message}
      </p>
    )
  }

  return (
    <DealsTable
      deals={deals}
      stages={stages}
      total={total}
      search={search}
      onSearchChange={onSearchChange}
      onOpen={onOpen}
      isFetching={isFetching}
    />
  )
}
