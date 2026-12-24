import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { LoaderCircleIcon } from 'lucide-react'

import { billingQueries } from '@/features/billing'
import { Button } from '@/shared/components/ui/button'
import { formatShortDate } from '@/shared/lib'

interface BillingReturnPageProps {
  clientTransactionId: string
  cardToken: string | null
}

// Where Payphone sends the owner back: says what became of the payment. Payphone takes it back if nobody asks
// within 5 minutes, so it is asked on arriving
export function BillingReturnPage({ clientTransactionId, cardToken }: BillingReturnPageProps) {
  const { data: charge, error, isFetching, refetch } = useQuery(
    billingQueries.confirmation(clientTransactionId, cardToken),
  )

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start gap-3 p-6">
      <h1>Your payment</h1>
      <output className="flex items-center gap-2">
        {isFetching && (
          <>
            <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin" />
            Checking with Payphone…
          </>
        )}
        {!isFetching && charge?.status === 'APPROVED' &&
          `Payment received. Your plan is paid${charge.period_end ? ` until ${formatShortDate(charge.period_end)}` : ''}.`}
        {!isFetching && charge?.status === 'FAILED' && 'The payment didn’t go through. Nothing was charged to your plan.'}
        {!isFetching && charge?.status === 'PENDING' && 'Payphone hasn’t confirmed it yet.'}
      </output>
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      {!isFetching && (error || charge?.status === 'PENDING') && (
        <Button type="button" variant="secondary" onClick={() => void refetch()}>
          Check again
        </Button>
      )}
      <Button asChild variant="outline">
        <Link to="/billing">Back to billing</Link>
      </Button>
    </div>
  )
}
