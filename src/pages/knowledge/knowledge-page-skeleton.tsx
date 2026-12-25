import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'

// The page's shape while the document loads: the header and its sections
export function KnowledgePageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 p-4 md:p-6" aria-busy="true" aria-label={t('Loading what Urpi knows')}>
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-56 w-full" />
    </div>
  )
}
