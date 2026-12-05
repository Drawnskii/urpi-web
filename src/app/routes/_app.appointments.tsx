import { createFileRoute } from '@tanstack/react-router'

import { bookingQueries, parseAppointmentsSearch, resolveCalendar } from '@/features/bookings'
import { AppointmentsPage } from '@/pages/appointments/appointments-page'
import { AppointmentsPageSkeleton } from '@/pages/appointments/appointments-page-skeleton'
import { isMobileScreen } from '@/shared/hooks'

// The view and the day are in the address; the open appointment is not
export const Route = createFileRoute('/_app/appointments')({
  validateSearch: parseAppointmentsSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    const { from, to } = resolveCalendar(deps, isMobileScreen())
    return Promise.all([
      context.queryClient.ensureQueryData(bookingQueries.agenda(from, to)),
      context.queryClient.ensureQueryData(bookingQueries.hours(from, to)),
    ])
  },
  pendingComponent: AppointmentsPageSkeleton,
  component: AppointmentsPage,
})
