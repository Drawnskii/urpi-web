import { Skeleton } from '@/shared/components/ui/skeleton'

// The saved replies page's layout, with the form and the list as placeholders
export function SavedRepliesPageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6" aria-busy="true">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-10 md:grid-cols-2">
        <section className="flex flex-col gap-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-9 w-32" />
        </section>
        <section className="flex flex-col gap-4">
          <Skeleton className="h-6 w-32" />
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </section>
      </div>
    </div>
  )
}
