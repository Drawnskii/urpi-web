import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'
import { isoWeekday, rangeLabel, timeLabel } from '@/shared/lib'

import { useChangeClassDay, useChangeSlot } from '../api/classes-mutations'
import { dayTimeLabel, toldLabel, type DayChange, type TimetableSlot } from '../model/classes'

type Scope = 'DAY' | 'WEEKLY'

interface MoveClassDialogProps {
  slot: TimetableSlot
  name: string // the class type's
  from: { day: string; change: DayChange | null }
  to: { day: string; start: string; end: string } // where it was dropped or stretched: HH:MM:SS
  canManage: boolean // may change the weekly class itself
  onClose: (moved: boolean) => void // false: put it back where it was
}

// What a member says after dragging a class. That date only (the clients with a seat are told) is offered while it
// stays on its day; the weekly class itself (nobody is told) to whoever manages the business
export function MoveClassDialog({ slot, name, from, to, canManage, onClose }: MoveClassDialogProps) {
  const id = useId()
  const sameDay = from.day === to.day
  const [scope, setScope] = useState<Scope>(sameDay ? 'DAY' : 'WEEKLY')
  const [notify, setNotify] = useState(true)
  const [formError, setFormError] = useState<string>()
  const changeDay = useChangeClassDay()
  const changeSlot = useChangeSlot()
  const weekly = slot.on_date ? t('The class itself (it meets once)') : t('Every week from now on')
  const options = {
    ...(sameDay && { DAY: t('Only this date') }),
    ...(canManage && { WEEKLY: weekly }),
  } as Record<Scope, string>
  const canMove = Object.keys(options).length > 0
  const onError = (error: Error) => setFormError(error.message)
  const was = `${rangeLabel('day', from.day)}, ${dayTimeLabel(slot, from.change)}`
  const becomes = `${rangeLabel('day', to.day)}, ${timeLabel(to.start)}–${timeLabel(to.end)}`

  function handleSubmit() {
    setFormError(undefined)
    if (scope === 'DAY') {
      changeDay.mutate(
        {
          slotId: slot.id,
          day: from.day,
          kind: 'MOVED',
          start: timeLabel(to.start),
          end: timeLabel(to.end),
          room: from.change?.room ?? null,
          reason: from.change?.reason ?? null,
          notify,
        },
        {
          onSuccess: (result) => {
            toast.success(notify ? t('Class moved. {told}', { told: toldLabel(result) }) : t('Class moved.'))
            onClose(true)
          },
          onError,
        },
      )
      return
    }
    changeSlot.mutate(
      {
        slotId: slot.id,
        class_type_id: slot.class_type_id,
        weekday: slot.on_date ? null : isoWeekday(to.day),
        on_date: slot.on_date ? to.day : null,
        start: timeLabel(to.start),
        end: timeLabel(to.end),
        capacity: slot.capacity,
        level: slot.level,
        requires: slot.requires,
        teacher: slot.teacher,
        room: slot.room,
        is_active: slot.is_active,
      },
      {
        onSuccess: () => {
          toast.success(t('Class changed'))
          onClose(true)
        },
        onError,
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose(false)}>
      <DialogContent>
        <DialogView
          title={t('Move the class?')}
          description={t('{name}: {was}, to {becomes}.', { name, was, becomes })}
          onCancel={() => onClose(false)}
          error={formError}
          submit={
            canMove
              ? {
                  label: t('Move'),
                  pendingLabel: t('Moving…'),
                  isPending: changeDay.isPending || changeSlot.isPending,
                  onSubmit: handleSubmit,
                }
              : undefined
          }
        >
          {canMove ? (
            <LabelledSelect
              id={`${id}-scope`}
              label={t('What changes')}
              value={scope}
              options={options}
              onChange={setScope}
              className="w-full"
            />
          ) : (
            <p className="text-body-sm">{t('Only whoever manages the business can change the day a class meets.')}</p>
          )}
          {scope === 'DAY' && sameDay ? (
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor={`${id}-notify`}>{t('Tell the clients with a seat')}</Label>
              <Switch id={`${id}-notify`} checked={notify} onCheckedChange={setNotify} />
            </div>
          ) : (
            <p className="text-body-sm text-muted-foreground">{t('Nobody is told: tell your clients in their chats.')}</p>
          )}
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
