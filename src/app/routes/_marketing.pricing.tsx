import { createFileRoute } from '@tanstack/react-router'

import { billingQueries } from '@/features/billing'
import { PricingPage } from '@/pages/marketing/pricing-page'

export const Route = createFileRoute('/_marketing/pricing')({
  loader: ({ context }) => context.queryClient.ensureQueryData(billingQueries.plans()),
  component: PricingPage,
})
