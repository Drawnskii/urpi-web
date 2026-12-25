import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'

// The page's shape while the pipeline loads: the header, the filters and four columns
export function DealsPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6" aria-busy="true" aria-label={t('Loading the deals')}>
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-9 w-56" />
      </div>
      <Skeleton className="h-9 w-full max-w-xl" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-72 w-72 shrink-0" />
        ))}
      </div>
    </div>
  )
}
