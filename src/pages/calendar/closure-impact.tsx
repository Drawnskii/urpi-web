import { useQuery } from '@tanstack/react-query'

import { bookingQueries } from '@/features/bookings'
import { classCells } from '@/features/calendar'
import { classesQueries } from '@/features/classes'
import { addDays } from '@/shared/lib'

interface ClosureImpactProps {
  from: string
  to: string
  closed: boolean // nothing opens on them: their classes won't meet
  modules: { appointments: boolean; classes: boolean }
}

// The longest range the backend answers at once
const MAX_DAYS = 62

// What is already on the dates about to change, so nobody closes a day with people coming without knowing it. Nothing
// is moved or cancelled by changing the hours
export function ClosureImpact({ from, to, closed, modules }: ClosureImpactProps) {
  const valid = from <= to && to < addDays(from, MAX_DAYS)
  const { data: appointments = [] } = useQuery({
    ...bookingQueries.agenda(from, to),
    enabled: valid && modules.appointments,
  })
  const { data: timetable } = useQuery({ ...classesQueries.timetable(from, to), enabled: valid && modules.classes })
  const booked = appointments.filter((appointment) => appointment.status === 'BOOKED').length
  const classes =
    closed && timetable
      ? classCells(timetable).filter((cell) => cell.change?.kind !== 'CANCELLED' && cell.taken > 0)
      : []
  const seats = classes.reduce((total, cell) => total + cell.taken, 0)

  if (booked === 0 && seats === 0) return null
  return (
    <output className="block rounded-md bg-muted p-3 text-body-sm">
      Already on those dates:
      {booked > 0 && ` ${booked} booked ${booked === 1 ? 'appointment stays' : 'appointments stay'} booked.`}
      {seats > 0 && ` ${classes.length} ${classes.length === 1 ? 'class' : 'classes'} with ${seats} seats taken won’t meet.`}{' '}
      Move or cancel them, and tell your clients.
    </output>
  )
}
