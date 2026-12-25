import { PlusIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import { ClientPicker, NewClientForm, type Client } from '@/features/clients'
import { DatePicker } from '@/shared/components/date-picker'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent, DialogTrigger } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib'

import { useEnrollClient } from '../api/classes-mutations'
import {
  CLASS_TEXT_MAX_LENGTH,
  MAX_SEATS_PER_ENROLLMENT,
  planRules,
  slotTimeLabel,
  weekdayLabel,
  type Enrollment,
  type Plan,
  type Timetable,
  type TimetableSlot,
} from '../model/classes'
import { classTypeName } from '../model/class-type'
import { PlanForm } from './plan-form'

interface EnrollDialogProps {
  plans: Plan[]
  timetable: Timetable
  today: string // in the business's zone
  slotId?: string // enrolling from a class: its weekly slot picked already
  day?: string // and the day it was on: the period they pay for
  canAddPlan: boolean // may also put a new plan on sale, without leaving the dialog
  onEnrolled: (enrollment: Enrollment) => void
}

// "Enroll a client": a member enrolls a client by hand (a call, a walk-in) in a plan for a period. The same rules as the
// assistant's: the seats are held until the enrollment is confirmed, a full class is refused naming it and its day
export function EnrollDialog({ plans, timetable, today, slotId, day, canAddPlan, onEnrolled }: EnrollDialogProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant={slotId ? 'outline' : 'default'} size={slotId ? 'sm' : 'default'}>
          <PlusIcon aria-hidden="true" />
          {t('Enroll a client')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* Its own state is thrown away with the dialog's content: the next one starts empty */}
        <EnrollView
          plans={plans}
          timetable={timetable}
          today={today}
          slotId={slotId}
          day={day}
          canAddPlan={canAddPlan}
          onClose={() => setIsOpen(false)}
          onEnrolled={(enrollment) => {
            setIsOpen(false)
            toast.success(t('Client enrolled: their seats are held'))
            onEnrolled(enrollment)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

// Whether the plan lets its clients attend the slot: its class types, or any
function allows(plan: Plan, slot: TimetableSlot) {
  return plan.class_type_ids.length === 0 || plan.class_type_ids.includes(slot.class_type_id)
}

interface EnrollViewProps extends EnrollDialogProps {
  onClose: () => void
}

function EnrollView({ plans, timetable, today, slotId, day, canAddPlan, onClose, onEnrolled }: EnrollViewProps) {
  const id = useId()
  const onSale = plans.filter((plan) => plan.is_active)
  const [picked, setPicked] = useState<Client | null>(null)
  const [isAddingClient, setIsAddingClient] = useState(false) // the dialog shows the prospect's form in its place
  const [isAddingPlan, setIsAddingPlan] = useState(false) // likewise the plan's
  const fromSlot = timetable.slots.find((slot) => slot.id === slotId)
  // From a class, a plan of fixed classes that includes it starts with it picked
  const startingSlots = (plan: Plan | undefined) =>
    fromSlot && plan?.kind === 'FIXED_SLOTS' && allows(plan, fromSlot) ? [fromSlot.id] : []
  // From a class: the first plan whose classes include it
  const fromPlan = fromSlot && onSale.find((plan) => allows(plan, fromSlot))
  const [planId, setPlanId] = useState((fromPlan ?? onSale[0])?.id ?? '')
  const [slotIds, setSlotIds] = useState(() => startingSlots(fromPlan))
  const [periodDay, setPeriodDay] = useState(day ?? today)
  const [seats, setSeats] = useState('1')
  const [names, setNames] = useState('')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState<string>()
  const enroll = useEnrollClient()
  const plan = onSale.find((each) => each.id === planId)
  const slots = timetable.slots.filter((slot) => slot.is_active && (!plan || allows(plan, slot)))
  const planOptions = Object.fromEntries(onSale.map((each) => [each.id, each.name]))

  function handleSubmit() {
    const count = Number(seats)
    if (!picked) return setFormError(t('Choose who is enrolling'))
    if (!plan) return setFormError(t('Choose a plan'))
    if (plan.kind === 'FIXED_SLOTS' && slotIds.length === 0) return setFormError(t('Pick the weekly classes'))
    if (!Number.isInteger(count) || count < 1 || count > MAX_SEATS_PER_ENROLLMENT) {
      return setFormError(t('From 1 to {MAX_SEATS_PER_ENROLLMENT} seats', { MAX_SEATS_PER_ENROLLMENT }))
    }
    setFormError(undefined)
    enroll.mutate(
      {
        client_id: picked.id,
        plan_id: plan.id,
        slot_ids: plan.kind === 'FIXED_SLOTS' ? slotIds : [],
        period_day: periodDay || null,
        seats: count,
        attendees: names.split('\n').map((name) => name.trim()).filter(Boolean),
        notes: notes.trim() || null,
      },
      { onSuccess: onEnrolled, onError: (error) => setFormError(error.message) },
    )
  }

  if (isAddingClient) {
    return (
      <NewClientForm
        onBack={() => setIsAddingClient(false)}
        onCancel={() => setIsAddingClient(false)}
        onAdded={(client) => {
          setPicked(client)
          setIsAddingClient(false)
        }}
      />
    )
  }

  if (isAddingPlan) {
    const back = () => setIsAddingPlan(false)
    return (
      <PlanForm
        classTypes={timetable.class_types}
        onBack={back}
        onCancel={back}
        onSaved={(added) => {
          setPlanId(added.id)
          setSlotIds(startingSlots(added))
          back()
        }}
      />
    )
  }

  return (
    <DialogView
      title={t('Enroll a client')}
      description={t('In a plan, for a week, a month or some days. Their seats are held until you confirm the enrollment.')}
      onCancel={onClose}
      error={formError}
      submit={{ label: t('Enroll'), pendingLabel: t('Enrolling…'), isPending: enroll.isPending, onSubmit: handleSubmit }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-client`}>{t('Client')}</Label>
        <ClientPicker
          id={`${id}-client`}
          value={picked}
          onChange={setPicked}
          onAddProspect={() => setIsAddingClient(true)}
        />
      </div>
      {onSale.length === 0 && !canAddPlan ? (
        <p className="text-body-sm text-muted-foreground">{t('There are no plans on sale yet: add one first.')}</p>
      ) : (
        <LabelledSelect
          id={`${id}-plan`}
          label={t('Plan')}
          value={planId}
          options={planOptions}
          placeholder={t('No plans on sale yet')}
          action={canAddPlan ? { label: t('Add a plan'), onSelect: () => setIsAddingPlan(true) } : undefined}
          onChange={(next) => {
            setPlanId(next)
            setSlotIds(startingSlots(onSale.find((each) => each.id === next)))
          }}
          className="w-full"
        />
      )}
      {plan && (
        <p className="-mt-2 text-body-sm text-muted-foreground">
          {formatMoney(plan.total, plan.currency)}. {planRules(plan)}.
        </p>
      )}
      {plan?.kind === 'FIXED_SLOTS' && (
        <fieldset className="flex flex-col gap-2">
          <legend>{t('Weekly classes')}</legend>
          {slots.length === 0 && <p className="text-body-sm text-muted-foreground">{t('The timetable has no classes yet.')}</p>}
          {slots.map((slot) => (
            <div key={slot.id} className="flex items-center gap-2">
              <Checkbox
                id={`${id}-slot-${slot.id}`}
                checked={slotIds.includes(slot.id)}
                onCheckedChange={(checked) =>
                  setSlotIds(checked ? [...slotIds, slot.id] : slotIds.filter((each) => each !== slot.id))
                }
              />
              <Label htmlFor={`${id}-slot-${slot.id}`}>
                {weekdayLabel(slot.weekday)} {slotTimeLabel(slot)} · {classTypeName(timetable, slot.class_type_id)}
                {slot.level && ` (${slot.level})`}
              </Label>
            </div>
          ))}
        </fieldset>
      )}
      <FormField
        id={`${id}-period`}
        label={t('A day of the period')}
        hint={t('The week or the month it falls in is what they pay for.')}
      >
        <DatePicker
          id={`${id}-period`}
          value={periodDay}
          min={today}
          aria-describedby={`${id}-period-note`}
          onChange={setPeriodDay}
        />
      </FormField>
      <FormField id={`${id}-seats`} label={t('Seats')} hint={t('The client and who comes with them.')}>
        <Input
          id={`${id}-seats`}
          type="number"
          min={1}
          max={MAX_SEATS_PER_ENROLLMENT}
          value={seats}
          aria-describedby={`${id}-seats-note`}
          onChange={(event) => setSeats(event.target.value)}
        />
      </FormField>
      {Number(seats) > 1 && (
        <FormField id={`${id}-names`} label={t('Names (optional)')} hint={t('One per line.')}>
          <Textarea
            id={`${id}-names`}
            rows={3}
            value={names}
            aria-describedby={`${id}-names-note`}
            onChange={(event) => setNames(event.target.value)}
          />
        </FormField>
      )}
      <FormField id={`${id}-notes`} label={t('Notes (optional)')} hint={t('Allergies, what to bring.')}>
        <Textarea
          id={`${id}-notes`}
          value={notes}
          maxLength={CLASS_TEXT_MAX_LENGTH}
          aria-describedby={`${id}-notes-note`}
          onChange={(event) => setNotes(event.target.value)}
        />
      </FormField>
    </DialogView>
  )
}
