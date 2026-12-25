import { useSuspenseQuery } from '@tanstack/react-query'

import { WriteLockContext } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { useSetBillingDetails } from '../api/billing-mutations'
import { billingQueries } from '../api/billing-queries'
import { TaxDataForm } from './tax-data-form'

// Who the business's invoices are made out to, as its owner sets it
export function OwnerTaxData() {
  const { data: details } = useSuspenseQuery(billingQueries.details())
  const save = useSetBillingDetails()

  return (
    <section aria-labelledby="tax-data-title" className="flex w-full flex-col gap-2">
      <h2 id="tax-data-title">{t('Tax data')}</h2>
      <p className="text-body-sm text-muted-foreground">
        {t('Your invoices are made out to this. Without it they go to consumidor final, which can’t be deducted.')}
      </p>
      {/* A lapsed plan still saves it, like paying: the next invoice needs it */}
      <WriteLockContext value={null}>
        <TaxDataForm details={details} save={save} />
      </WriteLockContext>
    </section>
  )
}
