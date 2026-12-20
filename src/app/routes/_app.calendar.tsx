import { createFileRoute } from '@tanstack/react-router'

import { bookingQueries } from '@/features/bookings'
import { parseCalendarSearch, resolveCalendar } from '@/features/calendar'
import { classesQueries } from '@/features/classes'
import { chooseTenant, getCurrentTenantId, tenantQueries } from '@/features/tenants'
import { CalendarPage } from '@/pages/calendar/calendar-page'
import { CalendarPageSkeleton } from '@/pages/calendar/calendar-page-skeleton'
import { isMobileScreen } from '@/shared/hooks'

// The tab, the view, the day and what is shown are in the address; the open appointment, class or enrollment are not
export const Route = createFileRoute('/_app/calendar')({
  validateSearch: parseCalendarSearch,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    // Only what the business's modules answer: an off module's routes are 403
    const tenants = await queryClient.ensureQueryData(tenantQueries.list())
    const modules = chooseTenant(tenants, getCurrentTenantId())?.modules ?? []
    const { from, to } = resolveCalendar(deps, isMobileScreen())
    await Promise.all([
      queryClient.ensureQueryData(tenantQueries.scheduleOverrides(from, to)),
      ...(modules.includes('APPOINTMENTS')
        ? [
            queryClient.ensureQueryData(bookingQueries.agenda(from, to)),
            queryClient.ensureQueryData(bookingQueries.hours(from, to)),
            queryClient.ensureQueryData(bookingQueries.settings()),
          ]
        : []),
      ...(modules.includes('CLASSES')
        ? [
            queryClient.ensureQueryData(classesQueries.timetable(from, to)),
            queryClient.ensureQueryData(classesQueries.plans()),
            queryClient.ensureQueryData(classesQueries.settings()),
          ]
        : []),
    ])
  },
  pendingComponent: CalendarPageSkeleton,
  component: CalendarPage,
})
