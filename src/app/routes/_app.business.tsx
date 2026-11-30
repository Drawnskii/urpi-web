import { createFileRoute } from '@tanstack/react-router'

import { tenantQueries } from '@/features/tenants'
import { BusinessPage } from '@/pages/business/business-page'

// The route guard loaded the businesses, with their type and modules; the team is the members
export const Route = createFileRoute('/_app/business')({
  loader: ({ context }) => context.queryClient.ensureQueryData(tenantQueries.members()),
  component: BusinessPage,
})
