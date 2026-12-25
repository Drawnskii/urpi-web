import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'

// The page's shape while the settings and tools load: the settings, and the test chat beside them
export function AgentPageSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 gap-10 p-6 lg:grid-cols-2" aria-busy="true" aria-label={t('Loading the agent')}>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  )
}
