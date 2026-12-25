import { DownloadIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { WriteLockContext } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { useDeleteBusiness, useExportData } from '../api/tenant-mutations'

// The owner's: taking the business's data away, and deleting the business
export function DangerZone({ businessName }: { businessName: string }) {
  const exportData = useExportData()

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-destructive/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-sm">
          {t('Download your data: clients, chats, orders, appointments and the rest, as spreadsheet (CSV) files. Photos and voice notes are not included.')}
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={exportData.isPending}
          onClick={() => exportData.mutate(undefined, { onError: (error) => toast.error(error.message) })}
        >
          <DownloadIcon aria-hidden="true" />
          {exportData.isPending ? t('Preparing…') : t('Export data')}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-sm">
          {t('Delete the business: nobody can open it again, its WhatsApp number is disconnected and nothing more is charged.')}
        </p>
        <DeleteBusiness businessName={businessName} />
      </div>
    </div>
  )
}

function DeleteBusiness({ businessName }: { businessName: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const remove = useDeleteBusiness()
  // Kept busy once it succeeded: the page is leaving
  const isPending = remove.isPending || remove.isSuccess

  function handleOpenChange(open: boolean) {
    if (isPending) return
    setIsOpen(open)
    setTyped('')
    remove.reset()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive">
          {t('Delete business')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        {/* A business whose plan lapsed saves nothing else, but may still leave */}
        <WriteLockContext value={null}>
          <DialogView
            alert
            title={t('Delete {businessName}?', { businessName })}
            description={t('This can\'t be undone. Export your data first if you want to keep it.')}
            onCancel={() => handleOpenChange(false)}
            submit={{
              label: t('Delete business'),
              pendingLabel: t('Deleting…'),
              isPending,
              destructive: true,
              onSubmit: () => remove.mutate(typed),
            }}
            error={remove.error?.message}
          >
            <FormField id="delete-business-name" label={t('Type {businessName} to confirm', { businessName })}>
              <Input
                id="delete-business-name"
                value={typed}
                autoComplete="off"
                onChange={(event) => setTyped(event.target.value)}
              />
            </FormField>
          </DialogView>
        </WriteLockContext>
      </AlertDialogContent>
    </AlertDialog>
  )
}
