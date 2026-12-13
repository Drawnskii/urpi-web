import { createFileRoute } from '@tanstack/react-router'

import { classesQueries, parseClassesSearch, resolveClasses } from '@/features/classes'
import { ClassesPage } from '@/pages/classes/classes-page'
import { ClassesPageSkeleton } from '@/pages/classes/classes-page-skeleton'

// The tab and the week are in the address; the open class and enrollment are not
export const Route = createFileRoute('/_app/classes')({
  validateSearch: parseClassesSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    const { from, to } = resolveClasses(deps)
    return Promise.all([
      context.queryClient.ensureQueryData(classesQueries.timetable(from, to)),
      context.queryClient.ensureQueryData(classesQueries.plans()),
      context.queryClient.ensureQueryData(classesQueries.settings()),
      context.queryClient.ensureQueryData(classesQueries.enrollments()),
    ])
  },
  pendingComponent: ClassesPageSkeleton,
  component: ClassesPage,
})
