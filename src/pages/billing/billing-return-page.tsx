import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { LoaderCircleIcon } from 'lucide-react'

import { billingQueries } from '@/features/billing'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'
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
      <h1>{t('Your payment')}</h1>
      <output className="flex items-center gap-2">
        {isFetching && (
          <>
            <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin" />
            {t('Checking with Payphone…')}
          </>
        )}
        {!isFetching && charge?.status === 'APPROVED' &&
          charge.period_end
            ? t('Payment received. Your plan is paid until {shortDate}.', { shortDate: formatShortDate(charge.period_end) })
            : t('Payment received. Your plan is paid.')}
        {!isFetching && charge?.status === 'FAILED' && t('The payment didn’t go through. Nothing was charged to your plan.')}
        {!isFetching && charge?.status === 'PENDING' && t('Payphone hasn’t confirmed it yet.')}
      </output>
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      {!isFetching && (error || charge?.status === 'PENDING') && (
        <Button type="button" variant="secondary" onClick={() => void refetch()}>
          {t('Check again')}
        </Button>
      )}
      <Button asChild variant="outline">
        <Link to="/billing">{t('Back to billing')}</Link>
      </Button>
    </div>
  )
}
