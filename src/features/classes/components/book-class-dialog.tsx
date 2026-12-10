import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'

import { useBookClass } from '../api/classes-mutations'
import { slotTimeLabel, weekdayLabel, type Enrollment, type Timetable } from '../model/classes'
import { classTypeName } from '../model/timetable-week'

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
    if (!slotId) return setFormError('Choose a class')
    if (!day) return setFormError('Choose the day')
    setFormError(undefined)
    book.mutate(
      { enrollmentId: enrollment.id, slotId, day },
      {
        onSuccess: (booked) => {
          toast.success('Class booked')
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
          title="Book a class"
          description={`In ${enrollment.plan_name}, ${enrollment.period_start} to ${enrollment.period_end}. Pick the class and the day it meets.`}
          onCancel={onClose}
          error={formError}
          submit={{ label: 'Book', pendingLabel: 'Booking…', isPending: book.isPending, onSubmit: handleSubmit }}
        >
          {slots.length === 0 ? (
            <p className="text-body-sm text-muted-foreground">The timetable has no classes yet.</p>
          ) : (
            <LabelledSelect
              id={`${id}-slot`}
              label="Class"
              value={slotId}
              options={options}
              onChange={setSlotId}
              className="w-full"
            />
          )}
          <FormField id={`${id}-day`} label="Day" hint="A day the class meets, from today on.">
            <Input
              id={`${id}-day`}
              type="date"
              value={day}
              min={today}
              max={enrollment.period_end}
              aria-describedby={`${id}-day-note`}
              onChange={(event) => setDay(event.target.value)}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
