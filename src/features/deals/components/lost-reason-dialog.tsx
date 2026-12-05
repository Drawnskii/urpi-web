import { useState, type SubmitEvent } from 'react'

import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'

import { LOST_REASON_MAX_LENGTH } from '../model/deal'

interface LostReasonDialogProps {
  dealTitle: string
  onConfirm: (reason: string) => void
  onCancel: () => void
}

// Asked when a deal goes to the lost stage: why is optional, and the team reads it in the deal's timeline
export function LostReasonDialog({ dealTitle, onConfirm, onCancel }: LostReasonDialogProps) {
  const [reason, setReason] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onConfirm(reason.trim())
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Mark as lost?</DialogTitle>
            <DialogDescription>{dealTitle} moves to Lost. You can say why, if you know.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lost-reason">Why it was lost (optional)</Label>
            <Textarea
              id="lost-reason"
              value={reason}
              maxLength={LOST_REASON_MAX_LENGTH}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Mark as lost</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
