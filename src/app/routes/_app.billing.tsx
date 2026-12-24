import { createFileRoute } from '@tanstack/react-router'

import { billingQueries } from '@/features/billing'
import { BillingPage } from '@/pages/billing/billing-page'

// The owner's alone (the layout sends the rest to the chats)
export const Route = createFileRoute('/_app/billing')({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(billingQueries.entitlements()),
      context.queryClient.ensureQueryData(billingQueries.plans()),
      context.queryClient.ensureQueryData(billingQueries.charges()),
      context.queryClient.ensureQueryData(billingQueries.details()),
    ]),
  component: BillingPage,
})
