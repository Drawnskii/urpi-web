import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { Suspense, useState } from 'react'

import {
  AppointmentDrawer,
  AppointmentsCalendar,
  AppointmentsToolbar,
  AttendanceSummary,
  BookAppointmentDialog,
  bookingQueries,
  resolveCalendar,
  todayIn,
  type AppointmentsSearch,
} from '@/features/bookings'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { isMobileScreen } from '@/shared/hooks'

const route = getRouteApi('/_app/appointments')

const BROWSER_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone

export function AppointmentsPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const { view, date, from, to } = resolveCalendar(search, isMobileScreen())
  const { data: appointments } = useSuspenseQuery(bookingQueries.agenda(from, to))
  const { data: hours } = useSuspenseQuery(bookingQueries.hours(from, to))
  const [openId, setOpenId] = useState<string>()
  const open = appointments.find((appointment) => appointment.id === openId)
  const today = todayIn(hours.timezone)

  function handleChange(next: AppointmentsSearch) {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">Appointments</h1>
        <BookAppointmentDialog today={today} onBooked={(booked) => handleChange({ date: booked.day })} />
      </header>
      <AppointmentsToolbar view={view} date={date} today={today} onChange={handleChange} />
      <p className="text-body-sm text-muted-foreground">
        <AttendanceSummary appointments={appointments} />
        {hours.timezone !== BROWSER_ZONE && <> Times are in {hours.timezone.replaceAll('_', ' ')}.</>}
      </p>
      <div className="min-h-0 flex-1">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <AppointmentsCalendar
            view={view}
            date={date}
            timezone={hours.timezone}
            appointments={appointments}
            hours={hours}
            onOpen={setOpenId}
          />
        </Suspense>
      </div>
      {open && (
        <AppointmentDrawer
          appointment={open}
          timezone={hours.timezone}
          today={today}
          onClose={() => setOpenId(undefined)}
        />
      )}
    </div>
  )
}
