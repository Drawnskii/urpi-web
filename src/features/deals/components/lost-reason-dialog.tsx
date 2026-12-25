import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { LOST_REASON_MAX_LENGTH } from '../model/deal'

interface LostReasonDialogProps {
  dealTitle: string
  onConfirm: (reason: string) => void
  onCancel: () => void
}

// Asked when a deal goes to the lost stage: why is optional, and the team reads it in the deal's timeline
export function LostReasonDialog({ dealTitle, onConfirm, onCancel }: LostReasonDialogProps) {
  const [reason, setReason] = useState('')

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <DialogView
          title={t('Mark as lost?')}
          description={t('{dealTitle} moves to Lost. You can say why, if you know.', { dealTitle })}
          onCancel={onCancel}
          submit={{ label: t('Mark as lost'), onSubmit: () => onConfirm(reason.trim()) }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lost-reason">{t('Why it was lost (optional)')}</Label>
            <Textarea
              id="lost-reason"
              value={reason}
              maxLength={LOST_REASON_MAX_LENGTH}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
