import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'

import { useRescheduleAppointment } from '../api/booking-mutations'
import { rangeLabel } from '../model/appointment-calendar'
import { appointmentTimeLabel, type Appointment } from '../model/booking'
import { FreeTimes } from './free-times'

interface RescheduleAppointmentDialogProps {
  appointment: Appointment
  clientLabel: string
  today: string // in the business's zone
  onMoved: (appointment: Appointment) => void
  onClose: () => void
}

// Moves an appointment to another time the business has free: same service and length, the same rules as booking.
// Its own time counts as free. The client isn't messaged: the member tells them
export function RescheduleAppointmentDialog({
  appointment,
  clientLabel,
  today,
  onMoved,
  onClose,
}: RescheduleAppointmentDialogProps) {
  const [day, setDay] = useState(appointment.day)
  const [time, setTime] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const reschedule = useRescheduleAppointment()

  function handleSubmit() {
    if (!time) return setFormError('Choose a free time')
    setFormError(undefined)
    reschedule.mutate(
      { appointmentId: appointment.id, day, start: time },
      {
        onSuccess: (moved) => {
          toast.success('Appointment moved')
          onMoved(moved)
        },
        onError: (error) => {
          setFormError(error.message)
          setTime(undefined) // the times offered are read again: the one chosen may be gone
        },
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Move the appointment"
          description={`${clientLabel}, now ${rangeLabel('day', appointment.day)}, ${appointmentTimeLabel(appointment)}. They are not messaged: tell them in the chat.`}
          onCancel={onClose}
          error={formError}
          submit={{ label: 'Move', pendingLabel: 'Moving…', isPending: reschedule.isPending, onSubmit: handleSubmit }}
        >
          <FreeTimes
            day={day}
            serviceId={appointment.service_id ?? undefined}
            movingId={appointment.id}
            time={time}
            minDay={today}
            onDayChange={(next) => {
              setDay(next)
              setTime(undefined)
            }}
            onTimeChange={setTime}
          />
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
