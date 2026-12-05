import { attendanceOf } from '../model/appointment-calendar'
import type { AgendaAppointment } from '../model/booking'

interface AttendanceSummaryProps {
  appointments: Pick<AgendaAppointment, 'status'>[]
}

// How many of the range's appointments were done and how many clients did not come: the no-show rate, over those
// that were closed. The stats page ([9.1]) will show the business-wide figures
export function AttendanceSummary({ appointments }: AttendanceSummaryProps) {
  const { completed, noShows, noShowPercent } = attendanceOf(appointments)
  if (noShowPercent === null) return <>Nothing closed yet in what is shown.</>
  return (
    <>
      {completed} completed, {noShows} no show ({noShowPercent}%) in what is shown.
    </>
  )
}
