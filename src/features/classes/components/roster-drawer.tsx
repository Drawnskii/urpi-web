import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarXIcon, MessageSquareIcon, PencilIcon, UserPlusIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { t } from '@/shared/i18n'
import { formatDateTime, rangeLabel } from '@/shared/lib'

import { useLeaveWaitlist, useRecordAttendance } from '../api/classes-mutations'
import { classesQueries } from '../api/classes-queries'
import {
  ATTENDANCE_STATUS_LABELS,
  clientLabel,
  dayTimeLabel,
  slotTimeLabel,
  WAITLIST_STATUS_LABELS,
  type AttendanceStatus,
  type Enrollment,
  type Plan,
  type Roster,
  type Timetable,
  type TimetableSlot,
  type WaitlistEntry,
} from '../model/classes'
import { classTypeName } from '../model/class-type'
import { ClassDayDialog } from './class-day-dialog'
import { EnrollDialog } from './enroll-dialog'
import { EnrollmentBadges } from './enrollment-badges'
import { JoinWaitlistDialog } from './join-waitlist-dialog'
import { SeatsMeter } from './seats-meter'

interface RosterDrawerProps {
  slot: TimetableSlot
  day: string
  timetable: Timetable
  plans: Plan[] // for a client enrolled or put in line
  today: string // in the business's zone
  canManage: boolean // may change the slot
  onOpenEnrollment: (enrollment: Enrollment) => void
  onEdit: (slot: TimetableSlot) => void
  onClose: () => void
  renderEnrollmentAction?: (enrollment: Enrollment) => ReactNode // a receipt to review: the page's, from payments
}

// One class on one day beside the calendar: its seats, who comes (and what each has paid, and whether they came, when the
// business keeps attendance), and who waits for a seat. The class can be cancelled or moved that day, and a client put in
// line. A seat that freed is held for the first in line, and they are told by template (or by a member in their chat)
export function RosterDrawer({
  slot,
  day,
  timetable,
  plans,
  today,
  canManage,
  onOpenEnrollment,
  onEdit,
  onClose,
  renderEnrollmentAction,
}: RosterDrawerProps) {
  const { data: roster, isPending, isError } = useQuery(classesQueries.roster(slot.id, day))
  const name = classTypeName(timetable, slot.class_type_id)

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {name}
            {slot.level && ` · ${slot.level}`}
          </SheetTitle>
          <SheetDescription>
            <time dateTime={day}>{rangeLabel('day', day)}</time>, {roster ? dayTimeLabel(slot, roster.change) : slotTimeLabel(slot)}
            {slot.teacher && ` · ${slot.teacher}`}
            {slot.room && ` · ${slot.room}`}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
          {isPending && <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>}
          {isError && (
            <p role="alert" className="text-body-sm text-destructive">
              {t('The roster could not be loaded.')}
            </p>
          )}
          {roster && (
            <RosterBody
              roster={roster}
              slot={slot}
              pending={slot.days.find((each) => each.day === day)?.pending ?? 0}
              className={name}
              timetable={timetable}
              plans={plans}
              today={today}
              canManage={canManage}
              onOpenEnrollment={onOpenEnrollment}
              renderEnrollmentAction={renderEnrollmentAction}
            />
          )}
          {canManage && (
            <Button variant="outline" className="self-start" onClick={() => onEdit(slot)}>
              <PencilIcon aria-hidden="true" />
              {t('Edit this class')}
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

interface RosterBodyProps
  extends Pick<
    RosterDrawerProps,
    'timetable' | 'plans' | 'today' | 'canManage' | 'onOpenEnrollment' | 'renderEnrollmentAction'
  > {
  roster: Roster
  slot: TimetableSlot
  pending: number // seats of that day not confirmed yet
  className: string
}

function RosterBody({
  roster,
  slot,
  pending,
  className,
  timetable,
  plans,
  today,
  canManage,
  onOpenEnrollment,
  renderEnrollmentAction,
}: RosterBodyProps) {
  const [dialog, setDialog] = useState<'day' | 'line'>()
  const marks = new Map(roster.attendance.map((mark) => [mark.enrollment_id, mark.status]))
  return (
    <>
      {roster.is_closed && (
        <p className="rounded-md bg-muted p-3 text-body-sm">{t('The business is closed that day: there is no class.')}</p>
      )}
      {roster.change && (
        <p className="rounded-md bg-muted p-3 text-body-sm">
          {roster.change.kind === 'CANCELLED' ? t('This class is cancelled that day') : t('This class is moved that day')}
          {roster.change.reason && `: ${roster.change.reason}`}
          {roster.change.room && t('. Room: {room}', { room: roster.change.room })}
        </p>
      )}
      <SeatsMeter taken={roster.taken} pending={pending} capacity={slot.capacity} />
      <Button variant="outline" className="self-start" onClick={() => setDialog('day')}>
        <CalendarXIcon aria-hidden="true" />
        {roster.change ? t('Change what happens that day') : t('Cancel or move this day')}
      </Button>
      <section className="flex flex-col gap-2">
        <h3 className="text-h4">{t('Who comes')}</h3>
        {!roster.is_closed && roster.day >= today && (
          <div className="self-start">
            <EnrollDialog
              plans={plans}
              timetable={timetable}
              today={today}
              slotId={slot.id}
              day={roster.day}
              canAddPlan={canManage}
              onEnrolled={onOpenEnrollment}
            />
          </div>
        )}
        {roster.enrollments.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t('Nobody has a seat in this class that day.')}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {roster.enrollments.map((enrollment) => (
              <li key={enrollment.id} className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => onOpenEnrollment(enrollment)}
                  className="flex w-full flex-col gap-1 rounded-lg p-2 text-left outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-medium">{clientLabel(enrollment)}</span>
                    {enrollment.seats > 1 && <span className="text-body-sm tabular-nums">{t('{seats} seats', { seats: enrollment.seats })}</span>}
                  </span>
                  <span className="text-body-sm text-muted-foreground">{enrollment.plan_name}</span>
                  <EnrollmentBadges enrollment={enrollment} />
                </button>
                {renderEnrollmentAction?.(enrollment)}
                {roster.tracks_attendance && (
                  <AttendanceMarks slot={slot} day={roster.day} enrollment={enrollment} status={marks.get(enrollment.id)} />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-h4">{t('In line for a seat')}</h3>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setDialog('line')}>
          <UserPlusIcon aria-hidden="true" />
          {t('Put a client in line')}
        </Button>
        {roster.waiting.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t('Nobody is waiting.')}</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {roster.waiting.map((entry) => (
              <WaitingEntry key={entry.id} entry={entry} />
            ))}
          </ol>
        )}
      </section>
      {dialog === 'day' && (
        <ClassDayDialog
          slot={slot}
          day={roster.day}
          change={roster.change}
          className={className}
          onClose={() => setDialog(undefined)}
        />
      )}
      {dialog === 'line' && (
        <JoinWaitlistDialog slot={slot} day={roster.day} plans={plans} onClose={() => setDialog(undefined)} />
      )}
    </>
  )
}

interface AttendanceMarksProps {
  slot: TimetableSlot
  day: string
  enrollment: Enrollment
  status: AttendanceStatus | undefined
}

// Who came: one tap marks them, the same tap again clears it
function AttendanceMarks({ slot, day, enrollment, status }: AttendanceMarksProps) {
  const record = useRecordAttendance()
  return (
    <fieldset className="flex flex-wrap gap-1 px-2">
      <legend className="sr-only">{t('Attendance of {clientLabel}', { clientLabel: clientLabel(enrollment) })}</legend>
      {(Object.keys(ATTENDANCE_STATUS_LABELS) as AttendanceStatus[]).map((option) => (
        <Button
          writes
          key={option}
          size="sm"
          variant={status === option ? 'default' : 'outline'}
          aria-pressed={status === option}
          disabled={record.isPending}
          onClick={() =>
            record.mutate(
              { slotId: slot.id, day, enrollmentId: enrollment.id, status: status === option ? null : option },
              { onError: (error) => toast.error(error.message) },
            )
          }
        >
          {ATTENDANCE_STATUS_LABELS[option]}
        </Button>
      ))}
    </fieldset>
  )
}

function WaitingEntry({ entry }: { entry: WaitlistEntry }) {
  const leave = useLeaveWaitlist()
  const isOffered = entry.status === 'OFFERED'

  return (
    <li className="flex flex-col gap-1.5 rounded-lg border p-2">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate font-medium">{clientLabel(entry)}</span>
        <Badge variant={isOffered ? 'default' : 'secondary'}>{WAITLIST_STATUS_LABELS[entry.status]}</Badge>
      </div>
      {isOffered && entry.offered_until && (
        <p className="text-body-sm">
          {t('A seat is held for them until {dateTime}: tell them in the chat.', { dateTime: formatDateTime(entry.offered_until) })}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {entry.chat_id && (
          <Button asChild variant="outline" size="sm">
            <Link to="/chats/$chatId" params={{ chatId: entry.chat_id }}>
              <MessageSquareIcon aria-hidden="true" />
              {t('Open the chat')}
            </Link>
          </Button>
        )}
        <Button
          writes
          variant="ghost"
          size="sm"
          disabled={leave.isPending}
          onClick={() => leave.mutate(entry.id, { onError: (error) => toast.error(error.message) })}
        >
          {t('Take out of the line')}
        </Button>
      </div>
    </li>
  )
}
