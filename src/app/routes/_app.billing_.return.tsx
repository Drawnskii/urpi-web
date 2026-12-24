import { createFileRoute } from '@tanstack/react-router'

import { BillingReturnPage } from '@/pages/billing/billing-return-page'

// Payphone adds its own parameters to PAYPHONE_RESPONSE_URL: the charge's id, and `ctoken` when it can keep the card
export const Route = createFileRoute('/_app/billing_/return')({
  validateSearch: (search: Record<string, unknown>) => ({
    clientTransactionId: String(search.clientTransactionId ?? ''),
    ctoken: search.ctoken === undefined ? undefined : String(search.ctoken),
  }),
  component: ReturnRoute,
})

function ReturnRoute() {
  const { clientTransactionId, ctoken } = Route.useSearch()
  return <BillingReturnPage clientTransactionId={clientTransactionId} cardToken={ctoken ?? null} />
}
