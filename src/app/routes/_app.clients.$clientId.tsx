import { createFileRoute } from '@tanstack/react-router'

import { clientQueries } from '@/features/clients'
import { ClientPage } from '@/pages/clients/client-page'
import { ClientPageSkeleton } from '@/pages/clients/client-page-skeleton'

export const Route = createFileRoute('/_app/clients/$clientId')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(clientQueries.detail(params.clientId)),
  pendingComponent: ClientPageSkeleton,
  component: ClientPage,
})
