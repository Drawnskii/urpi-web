import { useQuery } from '@tanstack/react-query'

import { bookingQueries } from '@/features/bookings'
import { classCells } from '@/features/calendar'
import { CancelClassDays, classesQueries } from '@/features/classes'
import { tn } from '@/shared/i18n'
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
          {tn(
            booked,
            '1 appointment is booked on those dates and stays booked: move or cancel it, and tell your clients.',
            '{count} appointments are booked on those dates and stay booked: move or cancel them, and tell your clients.',
          )}
        </span>
      )}
      {seats > 0 && (
        <>
          <span>
            {tn(
              classes.length,
              '1 class with {seats} seats taken won’t meet. Cancel it first: a closed date no longer lists it.',
              '{count} classes with {seats} seats taken won’t meet. Cancel them first: a closed date no longer lists them.',
              { seats },
            )}
          </span>
          <CancelClassDays classes={classes.map(({ slot, day }) => ({ slotId: slot.id, day }))} />
        </>
      )}
    </output>
  )
}
