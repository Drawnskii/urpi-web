import { useQuery } from '@tanstack/react-query'

import { TaxDataForm } from '@/features/billing'
import { Skeleton } from '@/shared/components/ui/skeleton'

import { useSetTaxData } from '../api/invoicing-mutations'
import { invoicingQueries } from '../api/invoicing-queries'

// A business's tax data, on its page: staff set it for an owner who can't
export function TenantTaxData({ tenantId }: { tenantId: string }) {
  const { data: details, error } = useQuery(invoicingQueries.taxData(tenantId))
  const save = useSetTaxData(tenantId)

  return (
    <section aria-labelledby="tax-data-title" className="flex max-w-md flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id="tax-data-title" className="text-h4">
        Tax data
      </h2>
      {error ? (
        <p role="alert" className="text-body-sm text-destructive">
          {error.message}
        </p>
      ) : details === undefined ? (
        <Skeleton aria-hidden="true" className="h-32 w-full" />
      ) : (
        <TaxDataForm details={details} save={save} />
      )}
    </section>
  )
}
