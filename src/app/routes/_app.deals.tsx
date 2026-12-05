import { createFileRoute } from '@tanstack/react-router'

import { dealQueries, filtersOf, parseDealsSearch } from '@/features/deals'
import { DealsPage } from '@/pages/deals/deals-page'
import { DealsPageSkeleton } from '@/pages/deals/deals-page-skeleton'

// The view, the filters and the table's sort and page are in the address; the open deal is not
export const Route = createFileRoute('/_app/deals')({
  validateSearch: parseDealsSearch,
  loaderDeps: ({ search }) => filtersOf(search),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(dealQueries.pipeline(deps)),
  pendingComponent: DealsPageSkeleton,
  component: DealsPage,
})
