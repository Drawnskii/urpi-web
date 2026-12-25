import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DatePicker } from '@/shared/components/date-picker'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { t } from '@/shared/i18n'

import { useBookClass } from '../api/classes-mutations'
import { slotTimeLabel, weekdayLabel, type Enrollment, type Timetable } from '../model/classes'
import { classTypeName } from '../model/class-type'

interface BookClassDialogProps {
  enrollment: Enrollment
  timetable: Timetable
  today: string // in the business's zone
  onBooked: (enrollment: Enrollment) => void
  onClose: () => void
}

// A class of a flexible plan on a day. The backend checks the plan's limits and the seats: what it says is shown
export function BookClassDialog({ enrollment, timetable, today, onBooked, onClose }: BookClassDialogProps) {
  const id = useId()
  const slots = timetable.slots.filter((slot) => slot.is_active)
  const [slotId, setSlotId] = useState(slots[0]?.id ?? '')
  const [day, setDay] = useState(today > enrollment.period_start ? today : enrollment.period_start)
  const [formError, setFormError] = useState<string>()
  const book = useBookClass()
  const options = Object.fromEntries(
    slots.map((slot) => [
      slot.id,
      `${weekdayLabel(slot.weekday)} ${slotTimeLabel(slot)} · ${classTypeName(timetable, slot.class_type_id)}`,
    ]),
  )

  function handleSubmit() {
    if (!slotId) return setFormError(t('Choose a class'))
    if (!day) return setFormError(t('Choose the day'))
    setFormError(undefined)
    book.mutate(
      { enrollmentId: enrollment.id, slotId, day },
      {
        onSuccess: (booked) => {
          toast.success(t('Class booked'))
          onBooked(booked)
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title={t('Book a class')}
          description={t('In {plan_name}, {period_start} to {period_end}. Pick the class and the day it meets.', { plan_name: enrollment.plan_name, period_start: enrollment.period_start, period_end: enrollment.period_end })}
          onCancel={onClose}
          error={formError}
          submit={{ label: t('Book'), pendingLabel: t('Booking…'), isPending: book.isPending, onSubmit: handleSubmit }}
        >
          {slots.length === 0 ? (
            <p className="text-body-sm text-muted-foreground">{t('The timetable has no classes yet.')}</p>
          ) : (
            <LabelledSelect
              id={`${id}-slot`}
              label={t('Class')}
              value={slotId}
              options={options}
              onChange={setSlotId}
              className="w-full"
            />
          )}
          <FormField id={`${id}-day`} label={t('Day')} hint={t('A day the class meets, from today on.')}>
            <DatePicker
              id={`${id}-day`}
              value={day}
              min={today}
              max={enrollment.period_end}
              aria-describedby={`${id}-day-note`}
              onChange={setDay}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
