import { useQuery } from '@tanstack/react-query'

import { bookingQueries } from '@/features/bookings'
import { classCells } from '@/features/calendar'
import { CancelClassDays, classesQueries } from '@/features/classes'
import { addDays } from '@/shared/lib'

interface ClosureImpactProps {
  from: string
  to: string
  closed: boolean // nothing opens on them: their classes won't meet
  modules: { appointments: boolean; classes: boolean }
}

// The longest range the backend answers at once
const MAX_DAYS = 62

// What is already on the dates about to change, so nobody closes a day with people coming without knowing it. Changing
// the hours moves and cancels nothing and tells nobody: the classes are cancelled here, before the date stops listing
// them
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
    <output className="flex flex-col gap-2 rounded-md bg-muted p-3 text-body-sm">
      {booked > 0 && (
        <span>
          {booked === 1 ? '1 appointment is' : `${booked} appointments are`} booked on those dates and{' '}
          {booked === 1 ? 'stays' : 'stay'} booked: move or cancel {booked === 1 ? 'it' : 'them'}, and tell your clients.
        </span>
      )}
      {seats > 0 && (
        <>
          <span>
            {classes.length === 1 ? '1 class' : `${classes.length} classes`} with {seats} seats taken won’t meet.
            Cancel {classes.length === 1 ? 'it' : 'them'} first: a closed date no longer lists{' '}
            {classes.length === 1 ? 'it' : 'them'}.
          </span>
          <CancelClassDays classes={classes.map(({ slot, day }) => ({ slotId: slot.id, day }))} />
        </>
      )}
    </output>
  )
}
