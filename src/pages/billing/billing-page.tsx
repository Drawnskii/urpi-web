import { ChargeHistory, OwnerTaxData, PlanCard } from '@/features/billing'
import { t } from '@/shared/i18n'

export function BillingPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start gap-6 p-6">
      <h1>{t('Billing')}</h1>
      <PlanCard />
      <OwnerTaxData />
      <ChargeHistory />
    </div>
  )
}
