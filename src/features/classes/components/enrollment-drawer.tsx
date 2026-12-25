import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { t, tn } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib'

import { useConfirmEnrollment, useDropClass, useRefundEnrollment } from '../api/classes-mutations'
import {
  amountDue,
  clientLabel,
  dayLabel,
  slotTimeLabel,
  weekdayLabel,
  type Enrollment,
  type Hold,
  type Timetable,
} from '../model/classes'
import { classTypeName } from '../model/class-type'
import { BookClassDialog } from './book-class-dialog'
import { CancelEnrollmentDialog } from './cancel-enrollment-dialog'
import { EnrollmentBadges } from './enrollment-badges'
import { RecordPaymentDialog } from './record-payment-dialog'

interface EnrollmentDrawerProps {
  enrollment: Enrollment
  timetable: Timetable // to say what each class is
  today: string // in the business's zone
  onClose: () => void
  renderPayments?: (enrollment: Enrollment) => ReactNode // what the page puts in the drawer: payments is another feature
}

type DrawerDialog = 'payment' | 'book' | 'cancel'

// One enrollment beside the lists: who and for what period, the classes it holds, what is paid, and what a member does
// with it: confirm it once it's paid, record the payment, book or drop the classes of a flexible plan, refund, cancel.
// It shows what the last answer said, so a change shows at once
export function EnrollmentDrawer({ enrollment: initial, timetable, today, onClose, renderPayments }: EnrollmentDrawerProps) {
  const [enrollment, setEnrollment] = useState(initial)
  const [dialog, setDialog] = useState<DrawerDialog>()
  const confirm = useConfirmEnrollment()
  const refund = useRefundEnrollment()
  const isActive = enrollment.status !== 'CANCELLED'
  const label = clientLabel(enrollment)

  function run(change: typeof confirm | typeof refund, done: string) {
    change.mutate(enrollment.id, {
      onSuccess: (changed) => {
        setEnrollment(changed)
        toast.success(done)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{label}</SheetTitle>
          <SheetDescription>{enrollment.plan_name}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
          <EnrollmentBadges enrollment={enrollment} />
          <Details enrollment={enrollment} />
          <Classes enrollment={enrollment} timetable={timetable} />
          <div className="flex flex-wrap gap-2">
            {enrollment.chat_id && (
              <Button asChild variant="outline">
                <Link to="/chats/$chatId" params={{ chatId: enrollment.chat_id }}>
                  <MessageSquareIcon aria-hidden="true" />
                  {t('Open the chat')}
                </Link>
              </Button>
            )}
            {isActive && enrollment.status === 'RESERVED' && (
              <Button writes disabled={confirm.isPending} onClick={() => run(confirm, t('Enrollment confirmed'))}>
                {t('Confirm')}
              </Button>
            )}
            {isActive && (
              <Button variant="outline" onClick={() => setDialog('payment')}>
                {t('Record a payment')}
              </Button>
            )}
            {Number(enrollment.amount_paid) > 0 && enrollment.payment_status !== 'REFUNDED' && (
              <Button writes variant="outline" disabled={refund.isPending} onClick={() => run(refund, t('Marked as refunded'))}>
                {t('Mark as refunded')}
              </Button>
            )}
            {isActive && enrollment.kind === 'FLEXIBLE' && (
              <Button variant="outline" onClick={() => setDialog('book')}>
                {t('Book a class')}
              </Button>
            )}
            {isActive && (
              <Button variant="outline" onClick={() => setDialog('cancel')}>
                {t('Cancel enrollment')}
              </Button>
            )}
          </div>
          {enrollment.status === 'RESERVED' && (
            <p className="text-body-sm text-muted-foreground">
              {t('Its seats are held until the time to pay ends. Confirm the payment once it is there; the assistant never confirms a payment.')}
            </p>
          )}
          {renderPayments?.(enrollment)}
        </div>
        {dialog === 'payment' && (
          <RecordPaymentDialog
            enrollment={enrollment}
            onRecorded={(recorded) => {
              setEnrollment(recorded)
              setDialog(undefined)
            }}
            onClose={() => setDialog(undefined)}
          />
        )}
        {dialog === 'book' && (
          <BookClassDialog
            enrollment={enrollment}
            timetable={timetable}
            today={today}
            onBooked={(booked) => {
              setEnrollment(booked)
              setDialog(undefined)
            }}
            onClose={() => setDialog(undefined)}
          />
        )}
        {dialog === 'cancel' && (
          <CancelEnrollmentDialog
            enrollment={enrollment}
            onCancelled={(cancelled) => {
              setEnrollment(cancelled)
              setDialog(undefined)
            }}
            onClose={() => setDialog(undefined)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function Details({ enrollment }: { enrollment: Enrollment }) {
  const due = amountDue(enrollment)
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm">
      <dt className="text-muted-foreground">{t('Client')}</dt>
      <dd>
        <Link
          to="/clients/$clientId"
          params={{ clientId: enrollment.client_id }}
          className="underline underline-offset-4"
        >
          {clientLabel(enrollment)}
        </Link>
        {enrollment.client_name && enrollment.client_phone_number && (
          <span className="text-muted-foreground"> · {enrollment.client_phone_number}</span>
        )}
      </dd>
      <dt className="text-muted-foreground">{t('Period')}</dt>
      <dd>
        {t('{from} to {to}', { from: dayLabel(enrollment.period_start), to: dayLabel(enrollment.period_end) })}
      </dd>
      <dt className="text-muted-foreground">{t('Seats')}</dt>
      <dd>
        {enrollment.seats}
        {enrollment.attendees.length > 0 && ` · ${enrollment.attendees.join(', ')}`}
      </dd>
      <dt className="text-muted-foreground">{t('Total')}</dt>
      <dd>
        {formatMoney(enrollment.total, enrollment.currency)}
        {enrollment.deposit && <span className="text-muted-foreground">{' '}{t('· deposit {money}', { money: formatMoney(enrollment.deposit, enrollment.currency) })}</span>}
      </dd>
      <dt className="text-muted-foreground">{t('Paid')}</dt>
      <dd>
        {formatMoney(enrollment.amount_paid, enrollment.currency)}
        {due > 0 && enrollment.status !== 'CANCELLED' && (
          <span className="text-muted-foreground">{' '}{t('· {money} to pay', { money: formatMoney(String(due), enrollment.currency) })}</span>
        )}
      </dd>
      {enrollment.notes && (
        <>
          <dt className="text-muted-foreground">{t('Notes')}</dt>
          <dd className="whitespace-pre-wrap">{enrollment.notes}</dd>
        </>
      )}
      <dt className="text-muted-foreground">{t('Code')}</dt>
      <dd className="font-mono">{enrollment.code}</dd>
      <dt className="text-muted-foreground">{t('Made by')}</dt>
      <dd>{enrollment.source === 'AGENT' ? t('The assistant, in the chat') : t('A member')}</dd>
    </dl>
  )
}

function Classes({ enrollment, timetable }: { enrollment: Enrollment; timetable: Timetable }) {
  const drop = useDropClass()
  const isFixed = enrollment.kind === 'FIXED_SLOTS'
  const holds = [...enrollment.holds].sort((a, b) => a.first_day.localeCompare(b.first_day))

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-h4">{isFixed ? t('Classes, every week') : t('Classes booked')}</h3>
      {!isFixed && (enrollment.classes_left !== null || enrollment.hours_left !== null) && (
        <p className="text-body-sm text-muted-foreground">
          {enrollment.classes_left !== null && tn(enrollment.classes_left, '{count} class left.', '{count} classes left.')}{' '}
          {enrollment.hours_left !== null &&
            t('{used} hours used, {left} left.', { used: Number(enrollment.hours_used), left: Number(enrollment.hours_left) })}
        </p>
      )}
      {holds.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">
          {isFixed ? t('It holds no classes.') : t('No class booked yet: book them one by one.')}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {holds.map((hold) => (
            <li key={`${hold.slot_id}-${hold.first_day}`} className="flex items-center justify-between gap-2">
              <span className="text-body-sm">{holdLabel(hold, timetable, isFixed)}</span>
              {!isFixed && enrollment.status !== 'CANCELLED' && (
                <Button
                  writes
                  variant="ghost"
                  size="sm"
                  disabled={drop.isPending}
                  onClick={() =>
                    drop.mutate(
                      { enrollmentId: enrollment.id, slotId: hold.slot_id, day: hold.first_day },
                      { onError: (error) => toast.error(error.message) },
                    )
                  }
                >
                  {t('Drop')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// "Monday 19:00–20:30 Bachata (básico)", with the day for a class booked on its own
function holdLabel(hold: Hold, timetable: Timetable, isFixed: boolean) {
  const kind = classTypeName(timetable, hold.class_type_id)
  const level = hold.level ? ` (${hold.level})` : ''
  const when = `${weekdayLabel(hold.weekday)} ${slotTimeLabel(hold)} ${kind}${level}`
  return isFixed ? when : `${dayLabel(hold.first_day)}, ${when}`
}
