import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { rangeLabel } from '@/shared/lib'

import { useRescheduleAppointment } from '../api/booking-mutations'
import { clientLabel } from '../model/appointment-status'
import { appointmentTimeLabel, timeLabel, type AgendaAppointment } from '../model/booking'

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
          toast.success('Appointment moved')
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
          title="Move the appointment?"
          description={`${clientLabel(appointment)}, ${appointment.name}. They are not messaged: tell them in the chat.`}
          onCancel={() => onClose(false)}
          error={formError}
          submit={{ label: 'Move', pendingLabel: 'Moving…', isPending: reschedule.isPending, onSubmit: handleSubmit }}
        >
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            <dt className="text-muted-foreground">From</dt>
            <dd>
              {rangeLabel('day', appointment.day)}, {appointmentTimeLabel(appointment)}
            </dd>
            <dt className="text-muted-foreground">To</dt>
            <dd>
              {rangeLabel('day', day)}, {timeLabel(start)}
            </dd>
          </dl>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
