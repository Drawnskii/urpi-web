import { Suspense, useMemo, useState } from 'react'

import {
  AppointmentDrawer,
  AttendanceSummary,
  MoveAppointmentDialog,
  type AgendaAppointment,
  type OpeningHours,
} from '@/features/bookings'
import {
  appointmentEvent,
  BusinessCalendar,
  CalendarLegend,
  CalendarToolbar,
  cellTimes,
  classCells,
  classEvent,
  closedEvents,
  closureEvents,
  filterShown,
  showOptions,
  openingTime,
  type CalendarItem,
  type CalendarSearch,
  type CalendarSpan,
} from '@/features/calendar'
import { MoveClassDialog, RosterDrawer, type Enrollment, type Plan, type Timetable, type TimetableSlot } from '@/features/classes'
import { ReceiptToConfirm, SubjectPayments } from '@/features/payments'
import type { ScheduleOverrideDay } from '@/features/tenants'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { isMobileScreen } from '@/shared/hooks'
import type { CalendarView as View } from '@/shared/lib'

const BROWSER_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone

// What was dragged, where to, and how to put it back
interface Move {
  item: CalendarItem
  to: CalendarSpan
  revert: () => void
}

interface CalendarViewProps {
  view: View
  date: string
  today: string // in the business's zone
  timezone: string
  show: string | undefined
  modules: { appointments: boolean; classes: boolean }
  appointments: AgendaAppointment[]
  hours: OpeningHours | undefined // none: the business takes no appointments
  overrides: ScheduleOverrideDay[]
  timetable: Timetable | undefined // none: the business has no classes
  plans: Plan[]
  canManageClasses: boolean
  snapMinutes: number
  onChange: (next: CalendarSearch) => void
  onPick: (span: CalendarSpan) => void
  onEditSlot: (slot: TimetableSlot) => void
  onOpenEnrollment: (enrollment: Enrollment) => void
}

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`

// The calendar itself: appointments and classes on one grid, what opens on a click and what a drag asks
export function CalendarView({
  view,
  date,
  today,
  timezone,
  show,
  modules,
  appointments,
  hours,
  overrides,
  timetable,
  plans,
  canManageClasses,
  snapMinutes,
  onChange,
  onPick,
  onEditSlot,
  onOpenEnrollment,
}: CalendarViewProps) {
  const [openAppointment, setOpenAppointment] = useState<string>()
  const [openCell, setOpenCell] = useState<{ slotId: string; day: string }>()
  const [move, setMove] = useState<Move>()
  const cells = useMemo(() => (timetable ? classCells(timetable) : []), [timetable])
  const options = showOptions(modules, cells)
  // A choice that is no longer offered (its teacher left) shows everything
  const offered = show && show in options ? show : undefined
  const shown = useMemo(() => filterShown(offered, appointments, cells), [offered, appointments, cells])
  const [now] = useState(() => new Date()) // what has started can't be dragged: the backend refuses it too
  const events = useMemo(
    () => [
      ...shown.appointments.map((appointment) => appointmentEvent(appointment, timezone, now)),
      ...(timetable ? shown.cells.map((cell) => classEvent(cell, timetable, today)) : []),
      ...(hours ? closedEvents(hours) : []),
      ...closureEvents(overrides),
    ],
    [shown, timetable, hours, overrides, timezone, today, now],
  )
  const scrollTime = useMemo(
    () => openingTime(hours, overrides, [...shown.appointments, ...shown.cells.map(cellTimes)]),
    [hours, overrides, shown],
  )

  const appointment = appointments.find((each) => each.id === openAppointment)
  // The class as the timetable has it now: its seats may have changed since it was opened
  const openSlot = openCell && timetable?.slots.find((slot) => slot.id === openCell.slotId)

  function handleOpen(item: CalendarItem) {
    if (item.kind === 'appointment') setOpenAppointment(item.appointment.id)
    else setOpenCell({ slotId: item.cell.slot.id, day: item.cell.day })
  }

  function handleMoved(moved: boolean) {
    if (!moved) move?.revert()
    setMove(undefined)
  }

  return (
    <>
      <CalendarToolbar view={view} date={date} today={today} show={show} showOptions={options} onChange={onChange} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CalendarLegend appointments={modules.appointments} classes={modules.classes} />
        {modules.appointments && (
          <p className="text-body-sm text-muted-foreground">
            <AttendanceSummary appointments={shown.appointments} />
          </p>
        )}
        {timezone !== BROWSER_ZONE && (
          <p className="text-body-sm text-muted-foreground">Times are in {timezone.replaceAll('_', ' ')}.</p>
        )}
      </div>
      <div className="min-h-96 flex-1">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <BusinessCalendar
            view={view}
            date={date}
            timezone={timezone}
            today={today}
            events={events}
            scrollTime={scrollTime}
            snap={clock(snapMinutes)}
            interactive={view !== 'list' && !isMobileScreen()}
            onOpen={handleOpen}
            onPick={onPick}
            onMove={(item, to, revert) => setMove({ item, to, revert })}
          />
        </Suspense>
      </div>
      {appointment && (
        <AppointmentDrawer
          appointment={appointment}
          timezone={timezone}
          today={today}
          onClose={() => setOpenAppointment(undefined)}
          renderPayments={({ id }) => <SubjectPayments subject={{ kind: 'APPOINTMENT', id }} />}
        />
      )}
      {openCell && openSlot && timetable && (
        <RosterDrawer
          slot={openSlot}
          day={openCell.day}
          timetable={timetable}
          plans={plans}
          today={today}
          canManage={canManageClasses}
          onOpenEnrollment={(enrollment) => {
            setOpenCell(undefined)
            onOpenEnrollment(enrollment)
          }}
          onEdit={(slot) => {
            setOpenCell(undefined)
            onEditSlot(slot)
          }}
          onClose={() => setOpenCell(undefined)}
          renderEnrollmentAction={({ id }) => <ReceiptToConfirm subjectId={id} />}
        />
      )}
      {move?.item.kind === 'appointment' && (
        <MoveAppointmentDialog
          appointment={move.item.appointment}
          day={move.to.day}
          // A month has no hours: the same time on the other day
          start={move.to.start ?? move.item.appointment.start}
          onClose={handleMoved}
        />
      )}
      {move?.item.kind === 'class' && (
        <MoveClassDialog
          slot={move.item.cell.slot}
          name={move.item.name}
          from={move.item.cell}
          to={{
            day: move.to.day,
            start: move.to.start ?? cellTimes(move.item.cell).start,
            end: move.to.end ?? cellTimes(move.item.cell).end,
          }}
          canManage={canManageClasses}
          onClose={handleMoved}
        />
      )}
    </>
  )
}
