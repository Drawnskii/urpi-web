import { Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

interface RemoveButtonProps {
  what: string // "the question Delivery": what the buttons and the dialog name
  description: string // what it means for the agent
  remove: { mutate: () => void; reset: () => void; isPending: boolean; error: Error | null }
}

// Asks first; the dialog stays open until the server confirms, or shows why not. The row goes once the document has
// lost it, and the dialog with it
export function RemoveButton({ what, description, remove }: RemoveButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) remove.reset()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Remove {what}', { what })} title={t('Remove')}>
          <Trash2Icon aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <DialogView
          alert
          title={t('Remove {what}?', { what })}
          description={description}
          cancelLabel={t('Keep it')}
          onCancel={() => handleOpenChange(false)}
          error={remove.error?.message}
          submit={{
            label: t('Remove'),
            pendingLabel: t('Removing…'),
            isPending: remove.isPending,
            destructive: true,
            onSubmit: remove.mutate,
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
