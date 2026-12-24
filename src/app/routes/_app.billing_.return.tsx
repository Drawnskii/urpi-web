import { createFileRoute, redirect } from '@tanstack/react-router'

import { BillingReturnPage } from '@/pages/billing/billing-return-page'

// Payphone adds its own parameters to PAYPHONE_RESPONSE_URL: the charge's id, and `ctoken` when it can keep the card
export const Route = createFileRoute('/_app/billing_/return')({
  validateSearch: (search: Record<string, unknown>) => ({
    clientTransactionId: String(search.clientTransactionId ?? ''),
    ctoken: search.ctoken === undefined ? undefined : String(search.ctoken),
  }),
  // Opened by hand, with no payment to ask about
  beforeLoad: ({ search }) => {
    if (!search.clientTransactionId) throw redirect({ to: '/billing' })
  },
  component: ReturnRoute,
})

function ReturnRoute() {
  const { clientTransactionId, ctoken } = Route.useSearch()
  return <BillingReturnPage clientTransactionId={clientTransactionId} cardToken={ctoken ?? null} />
}
