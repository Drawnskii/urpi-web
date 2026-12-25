import { useId, useState } from 'react'
import { toast } from 'sonner'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { DatePicker } from '@/shared/components/date-picker'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { TimeSelect } from '@/shared/components/time-select'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'
import { isoWeekday, timeLabel } from '@/shared/lib'

import { useAddSlot, useChangeSlot } from '../api/classes-mutations'
import {
  CLASS_SHORT_TEXT_MAX_LENGTH,
  WEEKDAYS,
  type Plan,
  type Slot,
  type SlotInput,
  type Timetable,
} from '../model/classes'
import { ClassTypeForm } from './class-type-form'

type Text = 'level' | 'requires' | 'teacher' | 'room'
type FieldErrors = Partial<Record<'capacity' | 'start' | 'end' | 'on_date', string>>

const WEEKDAY_LABELS = Object.fromEntries(WEEKDAYS.map(({ value, label }) => [String(value), label]))
const TEXTS: { field: Text; label: string; placeholder: string }[] = [
  { field: 'level', label: t('Level (optional)'), placeholder: 'Básico' },
  { field: 'requires', label: t('What a client needs first (optional)'), placeholder: 'Bachata básico' },
  { field: 'teacher', label: t('Teacher (optional)'), placeholder: t('Marta') },
  { field: 'room', label: t('Room (optional)'), placeholder: t('Sala 2') },
]

interface SlotViewProps {
  timetable: Timetable
  plans: Plan[] // a class type added from here says which of them sells it
  slot?: Slot // none: a new one
  initial?: { day: string; start?: string; end?: string } // picked on the calendar: YYYY-MM-DD and HH:MM
  onClose: () => void
}

// One weekly class: its class type, its day and time, its seats and who teaches it. A class with seats held keeps its
// day and its seats' count: the backend says so, and to add another and take this one off instead
export function SlotView({ timetable, plans, slot, initial, onClose }: SlotViewProps) {
  const id = useId()
  const types = timetable.class_types.filter((type) => type.is_active || type.id === slot?.class_type_id)
  const [classTypeId, setClassTypeId] = useState(slot?.class_type_id ?? types[0]?.id ?? '')
  const [isAddingType, setIsAddingType] = useState(false) // the dialog shows the class type's form in its place
  const [weekday, setWeekday] = useState(String(slot?.weekday ?? (initial ? isoWeekday(initial.day) : 1)))
  const [isOneOff, setIsOneOff] = useState(Boolean(slot?.on_date)) // a workshop: it meets on one date only
  const [onDate, setOnDate] = useState(slot?.on_date ?? initial?.day ?? '')
  const [start, setStart] = useState(slot ? timeLabel(slot.start) : (initial?.start ?? '19:00'))
  const [end, setEnd] = useState(slot ? timeLabel(slot.end) : (initial?.end ?? '20:00'))
  const [capacity, setCapacity] = useState(String(slot?.capacity ?? 20))
  const [texts, setTexts] = useState<Record<Text, string>>({
    level: slot?.level ?? '',
    requires: slot?.requires ?? '',
    teacher: slot?.teacher ?? '',
    room: slot?.room ?? '',
  })
  const [isActive, setIsActive] = useState(slot?.is_active ?? true)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const add = useAddSlot()
  const change = useChangeSlot()
  const isPending = add.isPending || change.isPending
  const typeOptions = Object.fromEntries(types.map((type) => [type.id, type.name]))

  function handleSubmit() {
    const seats = Number(capacity)
    const found: FieldErrors = {}
    if (!start) found.start = t('Say when it starts')
    if (!end) found.end = t('Say when it ends')
    if (start && end && start >= end) found.end = t('It ends after it starts')
    if (!Number.isInteger(seats) || seats < 1 || seats > 500) found.capacity = t('From 1 to 500 seats')
    if (isOneOff && !onDate) found.on_date = t('Say the date')
    setErrors(found)
    setFormError(undefined)
    if (!classTypeId) return setFormError(t('Add a class type first: what is taught'))
    if (Object.keys(found).length > 0) return
    const blankIsNone = (text: string) => text.trim() || null
    const input: SlotInput = {
      class_type_id: classTypeId,
      weekday: isOneOff ? null : Number(weekday),
      on_date: isOneOff ? onDate : null,
      start,
      end,
      capacity: seats,
      level: blankIsNone(texts.level),
      requires: blankIsNone(texts.requires),
      teacher: blankIsNone(texts.teacher),
      room: blankIsNone(texts.room),
    }
    const callbacks = {
      onSuccess: () => {
        toast.success(slot ? t('Class saved') : t('Class added'))
        onClose()
      },
      onError: (error: Error) => {
        if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) {
          setErrors(fieldErrorsFrom(error) as FieldErrors)
        } else setFormError(error.message)
      },
    }
    if (slot) change.mutate({ ...input, slotId: slot.id, is_active: isActive }, callbacks)
    else add.mutate(input, callbacks)
  }

  if (isAddingType) {
    const back = () => setIsAddingType(false)
    return (
      <ClassTypeForm
        classTypes={timetable.class_types}
        plans={plans}
        onBack={back}
        onCancel={back}
        onAdded={(added) => {
          setClassTypeId(added.id)
          back()
        }}
      />
    )
  }

  return (
    <DialogView
      title={slot ? t('Edit the class') : t('Add a class')}
      description={isOneOff ? t('A class that meets once, on its date.') : t('A class that meets every week, at the same time.')}
      onCancel={onClose}
      error={formError}
      submit={{ label: t('Save'), pendingLabel: t('Saving…'), isPending, onSubmit: handleSubmit }}
    >
      <LabelledSelect
        id={`${id}-type`}
        label={t('What is taught')}
        value={classTypeId}
        options={typeOptions}
        onChange={setClassTypeId}
        className="w-full"
        placeholder={t('No class types yet')}
        action={{ label: t('Add a class type'), onSelect: () => setIsAddingType(true) }}
      />
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={`${id}-once`}>{t('Meets once (a workshop)')}</Label>
        <Switch id={`${id}-once`} checked={isOneOff} onCheckedChange={setIsOneOff} />
      </div>
      {isOneOff ? (
        <FormField id={`${id}-date`} label={t('Date')} error={errors.on_date}>
          <DatePicker id={`${id}-date`} value={onDate} onChange={setOnDate} />
        </FormField>
      ) : (
        <LabelledSelect
          id={`${id}-weekday`}
          label={t('Day')}
          value={weekday}
          options={WEEKDAY_LABELS}
          onChange={setWeekday}
          className="w-full"
        />
      )}
      <div className="field-grid grid-cols-2">
        <FormField id={`${id}-start`} label={t('Starts')} error={errors.start}>
          <TimeSelect id={`${id}-start`} className="w-full" step={15} value={start} onChange={setStart} />
        </FormField>
        <FormField id={`${id}-end`} label={t('Ends')} error={errors.end}>
          <TimeSelect id={`${id}-end`} className="w-full" step={15} value={end} onChange={setEnd} />
        </FormField>
      </div>
      <FormField id={`${id}-capacity`} label={t('Seats')} error={errors.capacity}>
        <Input
          id={`${id}-capacity`}
          type="number"
          min={1}
          max={500}
          value={capacity}
          aria-invalid={Boolean(errors.capacity)}
          onChange={(event) => setCapacity(event.target.value)}
        />
      </FormField>
      {TEXTS.map(({ field, label, placeholder }) => (
        <FormField key={field} id={`${id}-${field}`} label={label}>
          <Input
            id={`${id}-${field}`}
            value={texts[field]}
            maxLength={CLASS_SHORT_TEXT_MAX_LENGTH}
            placeholder={placeholder}
            onChange={(event) => setTexts({ ...texts, [field]: event.target.value })}
          />
        </FormField>
      ))}
      {slot && (
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={`${id}-active`}>{t('On the timetable')}</Label>
          <Switch id={`${id}-active`} checked={isActive} onCheckedChange={setIsActive} />
        </div>
      )}
    </DialogView>
  )
}
