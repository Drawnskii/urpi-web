import { attendanceOf } from '../model/appointment-status'
import type { AgendaAppointment } from '../model/booking'

interface AttendanceSummaryProps {
  appointments: Pick<AgendaAppointment, 'status'>[]
}

// How many of the appointments shown were done and how many clients did not come: the no-show rate, over those that
// were closed. The dashboard has the business-wide figures
export function AttendanceSummary({ appointments }: AttendanceSummaryProps) {
  const { completed, noShows, noShowPercent } = attendanceOf(appointments)
  if (noShowPercent === null) return <>Nothing closed yet in what is shown.</>
  return (
    <>
      {completed} completed, {noShows} no show ({noShowPercent}%) in what is shown.
    </>
  )
}
