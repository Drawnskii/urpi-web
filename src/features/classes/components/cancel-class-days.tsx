import { CalendarXIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { t, tn } from '@/shared/i18n'

import { useCancelClassDays } from '../api/classes-mutations'
import { toldLabel } from '../model/classes'

// Cancels several classes on their dates at once, telling the clients with a seat by the business's template: before a
// date is closed, since a closed date's classes are no longer listed
export function CancelClassDays({ classes }: { classes: { slotId: string; day: string }[] }) {
  const cancel = useCancelClassDays()

  async function handleCancel() {
    try {
      // Not mutate's callbacks: once the classes read cancelled, the page takes this away before they would run
      const result = await cancel.mutateAsync(classes)
      toast.success(t('Classes cancelled. {told}', { told: toldLabel(result) }))
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Button
      writes
      type="button"
      variant="outline"
      size="sm"
      className="self-start"
      disabled={cancel.isPending}
      onClick={() => void handleCancel()}
    >
      <CalendarXIcon aria-hidden="true" />
      {cancel.isPending
        ? t('Cancelling…')
        : tn(classes.length, 'Cancel this class and tell the clients', 'Cancel these {count} classes and tell the clients')}
    </Button>
  )
}
