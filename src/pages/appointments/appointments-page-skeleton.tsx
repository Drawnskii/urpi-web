import { Skeleton } from '@/shared/components/ui/skeleton'

// The page's shape while the first range loads: the header, the toolbar and the calendar
export function AppointmentsPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6" aria-busy="true" aria-label="Loading the appointments">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-9 w-40" />
      </div>
      <Skeleton className="h-9 w-full max-w-xl" />
      <Skeleton className="min-h-0 flex-1" />
    </div>
  )
}
