import { Skeleton } from '@/shared/components/ui/skeleton'

// The page's shape while it loads: the title, the tabs and a few cards
export function PaymentsPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6" aria-busy="true" aria-label="Loading the payments">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-9 w-72" />
      {Array.from({ length: 3 }, (_, card) => (
        <Skeleton key={card} className="h-20 w-full" />
      ))}
    </div>
  )
}
