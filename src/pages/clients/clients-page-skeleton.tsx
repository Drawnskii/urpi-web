import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'

// The page's shape while the clients load: the header, the filters and the rows
export function ClientsPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6" aria-busy="true" aria-label={t('Loading the clients')}>
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-9 w-32" />
      </div>
      <Skeleton className="h-9 w-full max-w-xl" />
      <Skeleton className="h-96 w-full" />
    </div>
  )
}
