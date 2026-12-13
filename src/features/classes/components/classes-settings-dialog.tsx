import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'

import { useChangeClassesSettings } from '../api/classes-mutations'
import type { ClassesSettings } from '../model/classes'

const MAX_NOTICE_HOURS = 168

interface ClassesSettingsDialogProps {
  settings: ClassesSettings
  onClose: () => void
}

// How the business runs its classes: whether the roster keeps attendance, whether the clients are reminded by template
// (the day before a class, and before a plan ends: each costs the business a template), and how late a client may drop a
// class
export function ClassesSettingsDialog({ settings, onClose }: ClassesSettingsDialogProps) {
  const id = useId()
  const [trackAttendance, setTrackAttendance] = useState(settings.track_attendance)
  const [remindClients, setRemindClients] = useState(settings.remind_clients)
  const [noticeHours, setNoticeHours] = useState(String(settings.cancel_notice_hours))
  const [formError, setFormError] = useState<string>()
  const change = useChangeClassesSettings()

  function handleSubmit() {
    const hours = Number(noticeHours)
    if (!Number.isInteger(hours) || hours < 0 || hours > MAX_NOTICE_HOURS) {
      return setFormError(`From 0 to ${MAX_NOTICE_HOURS} hours`)
    }
    setFormError(undefined)
    change.mutate(
      { track_attendance: trackAttendance, remind_clients: remindClients, cancel_notice_hours: hours },
      {
        onSuccess: () => {
          toast.success('Settings saved')
          onClose()
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Class settings"
          description="How your classes run."
          onCancel={onClose}
          error={formError}
          submit={{ label: 'Save', pendingLabel: 'Saving…', isPending: change.isPending, onSubmit: handleSubmit }}
        >
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor={`${id}-attendance`}>Keep attendance: who came, who was late</Label>
            <Switch id={`${id}-attendance`} checked={trackAttendance} onCheckedChange={setTrackAttendance} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor={`${id}-remind`}>Remind clients the day before a class, and before a plan ends</Label>
            <Switch id={`${id}-remind`} checked={remindClients} onCheckedChange={setRemindClients} />
          </div>
          <FormField id={`${id}-notice`} label="Hours before a class a client may still drop it (0: any time)">
            <Input
              id={`${id}-notice`}
              type="number"
              min={0}
              max={MAX_NOTICE_HOURS}
              value={noticeHours}
              onChange={(event) => setNoticeHours(event.target.value)}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
