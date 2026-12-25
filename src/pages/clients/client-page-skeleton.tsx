import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'

// One client's layout while they load: the name, and the two columns
export function ClientPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 p-4 md:p-6" aria-busy="true" aria-label={t('Loading the client')}>
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  )
}
