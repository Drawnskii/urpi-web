import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { t } from '@/shared/i18n'
import { rangeLabel, timeLabel } from '@/shared/lib'

import { useRescheduleAppointment } from '../api/booking-mutations'
import { clientLabel } from '../model/appointment-status'
import { appointmentTimeLabel, type AgendaAppointment } from '../model/booking'

interface MoveAppointmentDialogProps {
  appointment: AgendaAppointment
  day: string // where it was dropped
  start: string // HH:MM:SS
  onClose: (moved: boolean) => void // false: put it back where it was
}

// What a member confirms after dragging an appointment: the backend still says whether that time is free. The client
// isn't messaged: the member tells them
export function MoveAppointmentDialog({ appointment, day, start, onClose }: MoveAppointmentDialogProps) {
  const [formError, setFormError] = useState<string>()
  const reschedule = useRescheduleAppointment()

  function handleSubmit() {
    setFormError(undefined)
    reschedule.mutate(
      { appointmentId: appointment.id, day, start },
      {
        onSuccess: () => {
          toast.success(t('Appointment moved'))
          onClose(true)
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose(false)}>
      <DialogContent>
        <DialogView
          title={t('Move the appointment?')}
          description={t('{clientLabel}, {name}. They are not messaged: tell them in the chat.', { clientLabel: clientLabel(appointment), name: appointment.name })}
          onCancel={() => onClose(false)}
          error={formError}
          submit={{ label: t('Move'), pendingLabel: t('Moving…'), isPending: reschedule.isPending, onSubmit: handleSubmit }}
        >
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            <dt className="text-muted-foreground">{t('From##move')}</dt>
            <dd>
              {rangeLabel('day', appointment.day)}, {appointmentTimeLabel(appointment)}
            </dd>
            <dt className="text-muted-foreground">{t('To##move')}</dt>
            <dd>
              {rangeLabel('day', day)}, {timeLabel(start)}
            </dd>
          </dl>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
