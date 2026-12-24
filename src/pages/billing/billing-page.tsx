import { ChargeHistory, OwnerTaxData, PlanCard } from '@/features/billing'

export function BillingPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-start gap-6 p-6">
      <h1>Billing</h1>
      <PlanCard />
      <OwnerTaxData />
      <ChargeHistory />
    </div>
  )
}
