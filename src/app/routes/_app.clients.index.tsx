import { createFileRoute } from '@tanstack/react-router'

import { clientQueries, parseClientsSearch } from '@/features/clients'
import { ClientsPage } from '@/pages/clients/clients-page'
import { ClientsPageSkeleton } from '@/pages/clients/clients-page-skeleton'

// The filters and the page are in the address
export const Route = createFileRoute('/_app/clients/')({
  validateSearch: parseClientsSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(clientQueries.list(deps)),
  pendingComponent: ClientsPageSkeleton,
  component: ClientsPage,
})
