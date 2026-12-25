import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { t } from '@/shared/i18n'
import { rangeLabel } from '@/shared/lib'

import { useCloseAppointment } from '../api/booking-mutations'
import { appointmentTone, clientLabel, hasStarted, TONE_LABELS } from '../model/appointment-status'
import { appointmentTimeLabel, type AgendaAppointment } from '../model/booking'
import { CancelAppointmentDialog } from './cancel-appointment-dialog'
import { RescheduleAppointmentDialog } from './reschedule-appointment-dialog'

interface AppointmentDrawerProps {
  appointment: AgendaAppointment
  timezone: string // the business's: when "now" is, for closing it
  today: string // in that zone
  onClose: () => void
  renderPayments?: (appointment: AgendaAppointment) => ReactNode // the payments feature's, given by the page
}

type DrawerDialog = 'move' | 'cancel'

// One appointment beside the calendar: who and what and when, whether the client said they're coming, the chat, and
// what a member does with it: move it, cancel it with a reason, and once it started, say it happened or the client
// didn't come
export function AppointmentDrawer({ appointment, timezone, today, onClose, renderPayments }: AppointmentDrawerProps) {
  const [dialog, setDialog] = useState<DrawerDialog>()
  const close = useCloseAppointment()
  const label = clientLabel(appointment)
  const tone = appointmentTone(appointment)
  const isBooked = appointment.status === 'BOOKED'
  const [now] = useState(() => new Date())
  const canClose = isBooked && hasStarted(appointment, timezone, now)

  function handleClose(outcome: 'COMPLETED' | 'NO_SHOW') {
    close.mutate(
      { appointmentId: appointment.id, outcome },
      {
        onSuccess: () => toast.success(outcome === 'COMPLETED' ? t('Marked as completed') : t('Marked as no show')),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{label}</SheetTitle>
          <SheetDescription>
            {appointment.name} · {appointmentTimeLabel(appointment)}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{TONE_LABELS[tone]}</Badge>
            {isBooked && appointment.chat_id && appointment.confirmation === 'NO_REPLY' && (
              <span className="text-body-sm text-muted-foreground">{t('Did not answer: you may call them')}</span>
            )}
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm">
            <dt className="text-muted-foreground">{t('When')}</dt>
            <dd>
              <time dateTime={appointment.day}>{rangeLabel('day', appointment.day)}</time>, {appointmentTimeLabel(appointment)}
            </dd>
            <dt className="text-muted-foreground">{t('Client')}</dt>
            <dd>
              <Link
                to="/clients/$clientId"
                params={{ clientId: appointment.client_id }}
                className="underline underline-offset-4"
              >
                {label}
              </Link>
              {appointment.client_name && appointment.client_phone_number && (
                <span className="text-muted-foreground"> · {appointment.client_phone_number}</span>
              )}
            </dd>
            <dt className="text-muted-foreground">{t('Service')}</dt>
            <dd>{appointment.name}</dd>
            {appointment.notes && (
              <>
                <dt className="text-muted-foreground">{t('Notes')}</dt>
                <dd className="whitespace-pre-wrap">{appointment.notes}</dd>
              </>
            )}
            <dt className="text-muted-foreground">{t('Code')}</dt>
            <dd className="font-mono">{appointment.code}</dd>
          </dl>
          {appointment.chat_id ? (
            <Button asChild variant="outline" className="self-start">
              <Link to="/chats/$chatId" params={{ chatId: appointment.chat_id }}>
                <MessageSquareIcon aria-hidden="true" />
                {t('Open the chat')}
              </Link>
            </Button>
          ) : (
            <p className="text-body-sm text-muted-foreground">
              {t('A member booked this one: the client has not written yet, so there is no chat.')}
            </p>
          )}
          {isBooked && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" disabled={appointment.service_id === null} onClick={() => setDialog('move')}>
                  {t('Move')}
                </Button>
                <Button variant="outline" onClick={() => setDialog('cancel')}>
                  {t('Cancel appointment')}
                </Button>
              </div>
              {appointment.service_id === null && (
                <p className="text-body-sm text-muted-foreground">
                  {t('Its service is no longer in the catalog, so it can only be cancelled.')}
                </p>
              )}
              {canClose ? (
                <div className="flex flex-wrap gap-2">
                  <Button writes disabled={close.isPending} onClick={() => handleClose('COMPLETED')}>
                    {t('Completed')}
                  </Button>
                  <Button writes variant="outline" disabled={close.isPending} onClick={() => handleClose('NO_SHOW')}>
                    {t('No show')}
                  </Button>
                </div>
              ) : (
                <p className="text-body-sm text-muted-foreground">
                  {t('Once it starts you can mark it completed, or that the client did not come.')}
                </p>
              )}
            </div>
          )}
          {renderPayments?.(appointment)}
        </div>
        {dialog === 'move' && (
          <RescheduleAppointmentDialog
            appointment={appointment}
            clientLabel={label}
            today={today}
            onMoved={onClose}
            onClose={() => setDialog(undefined)}
          />
        )}
        {dialog === 'cancel' && (
          <CancelAppointmentDialog
            appointment={appointment}
            clientLabel={label}
            onCancelled={() => setDialog(undefined)}
            onClose={() => setDialog(undefined)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
