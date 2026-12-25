import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DatePicker } from '@/shared/components/date-picker'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { AlertDialog, AlertDialogContent } from '@/shared/components/ui/alert-dialog'
import { t } from '@/shared/i18n'

import { useCancelCourse } from '../api/classes-mutations'
import { type Plan } from '../model/classes'

interface CancelCourseDialogProps {
  plan: Plan
  today: string // in the business's zone
  onClose: () => void
}

// Cancels a plan's period for everyone enrolled in it (a course that didn't fill): their seats are freed and offered to
// those in line, and each client is told by the business's template. What they paid stays recorded: refund it by hand
export function CancelCourseDialog({ plan, today, onClose }: CancelCourseDialogProps) {
  const id = useId()
  const [day, setDay] = useState(today)
  const [formError, setFormError] = useState<string>()
  const cancel = useCancelCourse()

  function handleSubmit() {
    if (!day) return setFormError(t('Pick a day of the period'))
    setFormError(undefined)
    cancel.mutate(
      { planId: plan.id, day },
      {
        onSuccess: (result) => {
          toast.success(t('{cancelled} enrollments cancelled; {told} clients were told', { cancelled: result.cancelled, told: result.told }))
          onClose()
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <DialogView
          alert
          title={t('Cancel {name}?', { name: plan.name })}
          description={t('Every enrollment for that period is cancelled, its seats are freed and each client is told. It can\'t be undone.')}
          onCancel={onClose}
          cancelLabel={t('Keep it')}
          error={formError}
          submit={{
            label: t('Cancel the period'),
            pendingLabel: t('Cancelling…'),
            isPending: cancel.isPending,
            destructive: true,
            onSubmit: handleSubmit,
          }}
        >
          <FormField id={`${id}-day`} label={t('Any day of the period to cancel')}>
            <DatePicker id={`${id}-day`} value={day} onChange={setDay} />
          </FormField>
        </DialogView>
      </AlertDialogContent>
    </AlertDialog>
  )
}
