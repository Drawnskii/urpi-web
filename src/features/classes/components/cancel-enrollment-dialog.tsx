import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent } from '@/shared/components/ui/alert-dialog'

import { useCancelEnrollment } from '../api/classes-mutations'
import { clientLabel, type Enrollment } from '../model/classes'

interface CancelEnrollmentDialogProps {
  enrollment: Enrollment
  onCancelled: (enrollment: Enrollment) => void
  onClose: () => void
}

// Cancels the whole enrollment: its seats are free, and offered to those in line. Nobody is messaged by it: the
// member tells the client in the chat, and refunds by hand what they paid
export function CancelEnrollmentDialog({ enrollment, onCancelled, onClose }: CancelEnrollmentDialogProps) {
  const [formError, setFormError] = useState<string>()
  const cancel = useCancelEnrollment()

  function handleSubmit() {
    cancel.mutate(enrollment.id, {
      onSuccess: (cancelled) => {
        toast.success('Enrollment cancelled')
        onCancelled(cancelled)
      },
      onError: (error) => setFormError(error.message),
    })
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <DialogView
          alert
          title="Cancel the enrollment?"
          description={`${clientLabel(enrollment)}, ${enrollment.plan_name}, ${enrollment.period_start} to ${enrollment.period_end}. Their seats are freed. They are not messaged: tell them in the chat.`}
          onCancel={onClose}
          cancelLabel="Keep it"
          error={formError}
          submit={{
            label: 'Cancel enrollment',
            pendingLabel: 'Cancelling…',
            isPending: cancel.isPending,
            destructive: true,
            onSubmit: handleSubmit,
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
