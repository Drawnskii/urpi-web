import { Skeleton } from '@/shared/components/ui/skeleton'

// The page's shape while the timetable loads: the title, the tabs and the week's seven columns
export function ClassesPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6" aria-busy="true" aria-label="Loading the classes">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-9 w-72" />
      <div className="grid gap-3 md:grid-cols-7">
        {Array.from({ length: 7 }, (_, day) => (
          <Skeleton key={day} className="h-48 w-full" />
        ))}
      </div>
    </div>
  )
}
