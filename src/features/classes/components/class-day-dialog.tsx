import { useId, useState } from 'react'
import { toast } from 'sonner'

import { isApiError } from '@/shared/api'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { TimeSelect } from '@/shared/components/time-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'
import { timeLabel } from '@/shared/lib'

import { useChangeClassDay } from '../api/classes-mutations'
import {
  CLASS_SHORT_TEXT_MAX_LENGTH,
  toldLabel,
  type DayChange,
  type DayChangeKind,
  type Slot,
} from '../model/classes'

type Action = DayChangeKind | 'RESTORE'

interface ClassDayDialogProps {
  slot: Slot
  day: string
  change: DayChange | null // what the class already has that day
  className: string
  onClose: () => void
}

// One class on one date: cancel it (the teacher is ill), move it to another time or room, or put it back as the
// timetable says. The clients with a seat that day are told by the business's template, once each
export function ClassDayDialog({ slot, day, change, className, onClose }: ClassDayDialogProps) {
  const id = useId()
  const [action, setAction] = useState<Action>(change?.kind ?? 'CANCELLED')
  const [start, setStart] = useState(timeLabel(change?.start ?? slot.start))
  const [end, setEnd] = useState(timeLabel(change?.end ?? slot.end))
  const [room, setRoom] = useState(change?.room ?? '')
  const [reason, setReason] = useState(change?.reason ?? '')
  const [notify, setNotify] = useState(true)
  const [formError, setFormError] = useState<string>()
  const changeDay = useChangeClassDay()
  // Putting it back is offered only for a class that has a change
  const options = {
    CANCELLED: t('Cancel this class'),
    MOVED: t('Move it to another time or room'),
    ...(change && { RESTORE: t('Put it back as the timetable says') }),
  } as Record<Action, string>

  function handleSubmit() {
    setFormError(undefined)
    const isMove = action === 'MOVED'
    if (isMove && start >= end) return setFormError(t('It ends after it starts'))
    changeDay.mutate(
      {
        slotId: slot.id,
        day,
        kind: action === 'RESTORE' ? null : action,
        start: isMove ? start : null,
        end: isMove ? end : null,
        room: isMove && room.trim() ? room.trim() : null,
        reason: action === 'RESTORE' ? null : reason.trim() || null,
        notify: notify && action !== 'RESTORE',
      },
      {
        onSuccess: (result) => {
          toast.success(action === 'RESTORE' ? t('Class put back') : t('Done. {told}', { told: toldLabel(result) }))
          onClose()
        },
        onError: (error) => setFormError(isApiError(error) ? error.message : t('Could not save it. Try again.')),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title={`${className}, ${day}`}
          description={t('Only this date changes: the timetable stays as it is.')}
          onCancel={onClose}
          error={formError}
          submit={{ label: t('Save'), pendingLabel: t('Saving…'), isPending: changeDay.isPending, onSubmit: handleSubmit }}
        >
          <LabelledSelect
            id={`${id}-action`}
            label={t('What happens')}
            value={action}
            options={options}
            onChange={setAction}
            className="w-full"
          />
          {action === 'MOVED' && (
            <>
              <div className="field-grid grid-cols-2">
                <FormField id={`${id}-start`} label={t('Starts')}>
                  <TimeSelect id={`${id}-start`} className="w-full" step={15} value={start} onChange={setStart} />
                </FormField>
                <FormField id={`${id}-end`} label={t('Ends')}>
                  <TimeSelect id={`${id}-end`} className="w-full" step={15} value={end} onChange={setEnd} />
                </FormField>
              </div>
              <FormField id={`${id}-room`} label={t('Room (optional)')}>
                <Input
                  id={`${id}-room`}
                  value={room}
                  maxLength={CLASS_SHORT_TEXT_MAX_LENGTH}
                  onChange={(event) => setRoom(event.target.value)}
                />
              </FormField>
            </>
          )}
          {action !== 'RESTORE' && (
            <>
              <FormField id={`${id}-reason`} label={t('Why (the clients read it, optional)')}>
                <Input
                  id={`${id}-reason`}
                  value={reason}
                  maxLength={CLASS_SHORT_TEXT_MAX_LENGTH}
                  placeholder="El profesor está enfermo"
                  onChange={(event) => setReason(event.target.value)}
                />
              </FormField>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor={`${id}-notify`}>{t('Tell the clients with a seat')}</Label>
                <Switch id={`${id}-notify`} checked={notify} onCheckedChange={setNotify} />
              </div>
            </>
          )}
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
