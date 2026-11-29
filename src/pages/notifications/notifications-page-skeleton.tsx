import { Skeleton } from '@/shared/components/ui/skeleton'

// The notifications page's layout, with the events and the quiet hours as placeholders
export function NotificationsPageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-6" aria-busy="true">
      <Skeleton className="h-10 w-64" />
      <section className="flex flex-col gap-4">
        <Skeleton className="h-6 w-32" />
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </section>
      <section className="flex flex-col gap-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-9 w-72 max-w-full" />
      </section>
    </div>
  )
}
