import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'

import { useCancelAppointment } from '../api/booking-mutations'
import { rangeLabel } from '../model/appointment-calendar'
import { APPOINTMENT_REASON_MAX_LENGTH, appointmentTimeLabel, type Appointment } from '../model/booking'

interface CancelAppointmentDialogProps {
  appointment: Appointment
  clientLabel: string
  onCancelled: (appointment: Appointment) => void
  onClose: () => void
}

// The business cancels, always saying why: the reason stays in the appointment's history. The client isn't messaged by
// it: the member tells them in the chat
export function CancelAppointmentDialog({
  appointment,
  clientLabel,
  onCancelled,
  onClose,
}: CancelAppointmentDialogProps) {
  const [reason, setReason] = useState('')
  const [formError, setFormError] = useState<string>()
  const cancel = useCancelAppointment()

  function handleSubmit() {
    if (!reason.trim()) return setFormError('Say why it is cancelled')
    setFormError(undefined)
    cancel.mutate(
      { appointmentId: appointment.id, reason: reason.trim() },
      {
        onSuccess: (cancelled) => {
          toast.success('Appointment cancelled')
          onCancelled(cancelled)
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Cancel the appointment?"
          description={`${clientLabel}, ${rangeLabel('day', appointment.day)}, ${appointmentTimeLabel(appointment)}. It frees the time. They are not messaged: tell them in the chat.`}
          onCancel={onClose}
          cancelLabel="Keep it"
          error={formError}
          submit={{
            label: 'Cancel appointment',
            pendingLabel: 'Cancelling…',
            isPending: cancel.isPending,
            destructive: true,
            onSubmit: handleSubmit,
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cancel-reason">Why it is cancelled</Label>
            <Textarea
              id="cancel-reason"
              value={reason}
              maxLength={APPOINTMENT_REASON_MAX_LENGTH}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
