import { useId, useState } from 'react'
import { toast } from 'sonner'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'
import { normalizeAmount } from '@/shared/lib'

import { useAddPlan, useChangePlan } from '../api/classes-mutations'
import {
  CLASS_NAME_MAX_LENGTH,
  CLASS_TEXT_MAX_LENGTH,
  PLAN_KIND_LABELS,
  PLAN_PERIOD_LABELS,
  type ClassType,
  type Plan,
  type PlanInput,
  type PlanKind,
  type PlanPeriod,
} from '../model/classes'

type Field = 'name' | 'price' | 'currency' | 'period_days' | 'slots_per_week' | 'classes_per_period' | 'hours_per_period'
type FieldErrors = Partial<Record<Field | 'materials_fee' | 'deposit' | 'max_hours_per_day' | 'min_enrollments', string>>

const MONEY = /^\d+(\.\d{1,2})?$/
const HOURS = /^\d+(\.\d{1,2})?$/

// What is typed and blank means none
const blankIsNone = (text: string) => text.trim() || null

interface PlanFormProps {
  classTypes: ClassType[]
  plan?: Plan // none: a new one
  // For a class type not saved yet: the plan includes it, and is only filled in here, for the type's form to save
  forNewType?: { name: string; draft?: PlanInput; onFilled: (input: PlanInput) => void }
  onSaved?: (plan: Plan) => void
  onCancel: () => void
  onBack?: () => void // opened from another dialog's view: the way back to it
}

// A dialog's view with what the business sells: a price for a period, and which classes it allows. A fixed plan holds
// the weekly classes the client picks for the whole period; a flexible one is booked class by class, within a number of
// classes a week or hours
export function PlanForm({ classTypes, plan, forNewType, onSaved, onCancel, onBack }: PlanFormProps) {
  const id = useId()
  const seed: PlanInput | undefined = plan ?? forNewType?.draft
  const [name, setName] = useState(seed?.name ?? '')
  const [description, setDescription] = useState(seed?.description ?? '')
  const [kind, setKind] = useState<PlanKind>(seed?.kind ?? 'FIXED_SLOTS')
  const [period, setPeriod] = useState<PlanPeriod>(seed?.period ?? 'MONTH')
  const [periodDays, setPeriodDays] = useState(String(seed?.period_days ?? 30))
  const [price, setPrice] = useState(seed?.price ?? '')
  const [currency, setCurrency] = useState(seed?.currency ?? 'USD')
  const [materialsFee, setMaterialsFee] = useState(seed?.materials_fee ?? '')
  const [deposit, setDeposit] = useState(seed?.deposit ?? '')
  const [slotsPerWeek, setSlotsPerWeek] = useState(String(seed?.slots_per_week ?? (seed ? '' : 2)))
  const [classesPerPeriod, setClassesPerPeriod] = useState(String(seed?.classes_per_period ?? ''))
  const [hoursPerPeriod, setHoursPerPeriod] = useState(seed?.hours_per_period ?? '')
  const [maxHoursPerDay, setMaxHoursPerDay] = useState(seed?.max_hours_per_day ?? '')
  const [minEnrollments, setMinEnrollments] = useState(seed?.min_enrollments?.toString() ?? '')
  const [typeIds, setTypeIds] = useState(seed?.class_type_ids ?? [])
  const [isActive, setIsActive] = useState(plan?.is_active ?? true)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const add = useAddPlan()
  const change = useChangePlan()
  const isFixed = kind === 'FIXED_SLOTS'

  function handleSubmit() {
    const found: FieldErrors = {}
    const amount = (text: string) => normalizeAmount(text)
    if (!name.trim()) found.name = t('Give the plan a name')
    if (!MONEY.test(amount(price))) found.price = t('A price, like 45 or 45.50')
    if (!/^[A-Za-z]{3}$/.test(currency.trim())) found.currency = t('A 3-letter code, like USD')
    if (materialsFee.trim() && !MONEY.test(amount(materialsFee))) found.materials_fee = t('An amount, like 5 or 5.50')
    if (deposit.trim() && !MONEY.test(amount(deposit))) found.deposit = t('An amount, like 10 or 10.50')
    if (period === 'DAYS' && !(Number(periodDays) >= 1 && Number(periodDays) <= 60)) found.period_days = t('From 1 to 60 days')
    if (slotsPerWeek.trim() && !(Number(slotsPerWeek) >= 1 && Number(slotsPerWeek) <= 14)) {
      found.slots_per_week = t('From 1 to 14 classes')
    }
    if (isFixed && !slotsPerWeek.trim()) found.slots_per_week = t('How many weekly classes the client picks')
    if (classesPerPeriod.trim() && !(Number(classesPerPeriod) >= 1 && Number(classesPerPeriod) <= 100)) {
      found.classes_per_period = t('From 1 to 100 classes')
    }
    if (hoursPerPeriod.trim() && !HOURS.test(amount(hoursPerPeriod))) found.hours_per_period = t('Hours, like 10 or 7.5')
    if (maxHoursPerDay.trim() && !HOURS.test(amount(maxHoursPerDay))) found.max_hours_per_day = t('Hours, like 2 or 1.5')
    if (minEnrollments.trim() && !(Number.isInteger(Number(minEnrollments)) && Number(minEnrollments) >= 1)) {
      found.min_enrollments = t('A whole number, 1 or more')
    }
    if (!isFixed && !slotsPerWeek.trim() && !classesPerPeriod.trim() && !hoursPerPeriod.trim()) {
      found.slots_per_week = t('Limit the classes a week, the classes or the hours of the period')
    }
    setErrors(found)
    setFormError(undefined)
    if (Object.keys(found).length > 0) return
    const input: PlanInput = {
      name: name.trim(),
      description: blankIsNone(description),
      kind,
      period,
      period_days: period === 'DAYS' ? Number(periodDays) : null,
      price: amount(price),
      currency: currency.trim().toUpperCase(),
      materials_fee: materialsFee.trim() ? amount(materialsFee) : null,
      deposit: deposit.trim() ? amount(deposit) : null,
      slots_per_week: slotsPerWeek.trim() ? Number(slotsPerWeek) : null,
      classes_per_period: !isFixed && classesPerPeriod.trim() ? Number(classesPerPeriod) : null,
      hours_per_period: !isFixed && hoursPerPeriod.trim() ? amount(hoursPerPeriod) : null,
      max_hours_per_day: maxHoursPerDay.trim() ? amount(maxHoursPerDay) : null,
      class_type_ids: typeIds,
      min_enrollments: minEnrollments.trim() ? Number(minEnrollments) : null,
    }
    if (forNewType) return forNewType.onFilled(input)
    const callbacks = {
      onSuccess: (saved: Plan) => {
        toast.success(plan ? t('Plan saved') : t('Plan added'))
        onSaved?.(saved)
      },
      onError: (error: Error) => {
        if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) {
          setErrors(fieldErrorsFrom(error) as FieldErrors)
        } else setFormError(error.message)
      },
    }
    if (plan) change.mutate({ ...input, planId: plan.id, is_active: isActive }, callbacks)
    else add.mutate(input, callbacks)
  }

  return (
    <DialogView
      title={plan ? t('Edit the plan') : t('Add a plan')}
      description={t('What the business sells: a price for a week, a month or some days, and the classes it allows.')}
      onBack={onBack}
      onCancel={onCancel}
      error={formError}
      submit={{
        label: forNewType ? t('Use this plan') : t('Save'),
        pendingLabel: t('Saving…'),
        isPending: add.isPending || change.isPending,
        onSubmit: handleSubmit,
      }}
    >
      <FormField id={`${id}-name`} label={t('Name')} error={errors.name}>
        <Input
          id={`${id}-name`}
          value={name}
          maxLength={CLASS_NAME_MAX_LENGTH}
          placeholder="4 días, 19:00–20:30"
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => setName(event.target.value)}
        />
      </FormField>
      <LabelledSelect
        id={`${id}-kind`}
        label={t('How it works')}
        value={kind}
        options={PLAN_KIND_LABELS}
        onChange={setKind}
        className="w-full"
      />
      <div className="field-grid grid-cols-2">
        <LabelledSelect
          id={`${id}-period`}
          label={t('Paid for a')}
          value={period}
          options={PLAN_PERIOD_LABELS}
          onChange={setPeriod}
          className="w-full"
        />
        {period === 'DAYS' && (
          <FormField id={`${id}-days`} label={t('Days')} error={errors.period_days}>
            <Input
              id={`${id}-days`}
              type="number"
              min={1}
              max={60}
              value={periodDays}
              onChange={(event) => setPeriodDays(event.target.value)}
            />
          </FormField>
        )}
      </div>
      <div className="field-grid grid-cols-2">
        <FormField id={`${id}-price`} label={t('Price')} error={errors.price}>
          <Input
            id={`${id}-price`}
            inputMode="decimal"
            value={price}
            aria-invalid={Boolean(errors.price)}
            onChange={(event) => setPrice(event.target.value)}
          />
        </FormField>
        <FormField id={`${id}-currency`} label={t('Currency')} error={errors.currency}>
          <Input
            id={`${id}-currency`}
            value={currency}
            maxLength={3}
            onChange={(event) => setCurrency(event.target.value)}
          />
        </FormField>
        <FormField id={`${id}-materials`} label={t('Materials (optional)')} error={errors.materials_fee}>
          <Input
            id={`${id}-materials`}
            inputMode="decimal"
            value={materialsFee}
            onChange={(event) => setMaterialsFee(event.target.value)}
          />
        </FormField>
        <FormField id={`${id}-deposit`} label={t('Deposit (optional)')} error={errors.deposit}>
          <Input
            id={`${id}-deposit`}
            inputMode="decimal"
            value={deposit}
            onChange={(event) => setDeposit(event.target.value)}
          />
        </FormField>
      </div>
      <FormField
        id={`${id}-slots`}
        label={isFixed ? t('Weekly classes the client picks') : t('Classes a week (optional)')}
        error={errors.slots_per_week}
      >
        <Input
          id={`${id}-slots`}
          type="number"
          min={1}
          max={14}
          value={slotsPerWeek}
          aria-invalid={Boolean(errors.slots_per_week)}
          onChange={(event) => setSlotsPerWeek(event.target.value)}
        />
      </FormField>
      {!isFixed && (
        <FormField id={`${id}-classes`} label={t('Classes in all (optional)')} error={errors.classes_per_period}>
          <Input
            id={`${id}-classes`}
            type="number"
            min={1}
            max={100}
            value={classesPerPeriod}
            onChange={(event) => setClassesPerPeriod(event.target.value)}
          />
        </FormField>
      )}
      {!isFixed && (
        <FormField id={`${id}-hours`} label={t('Hours in all (optional)')} error={errors.hours_per_period}>
          <Input
            id={`${id}-hours`}
            inputMode="decimal"
            value={hoursPerPeriod}
            onChange={(event) => setHoursPerPeriod(event.target.value)}
          />
        </FormField>
      )}
      <FormField id={`${id}-day-hours`} label={t('Most hours a day (optional)')} error={errors.max_hours_per_day}>
        <Input
          id={`${id}-day-hours`}
          inputMode="decimal"
          value={maxHoursPerDay}
          onChange={(event) => setMaxHoursPerDay(event.target.value)}
        />
      </FormField>
      <FormField
        id={`${id}-min`}
        label={t('Least enrollments to run it (optional)')}
        error={errors.min_enrollments}
      >
        <Input
          id={`${id}-min`}
          type="number"
          min={1}
          max={500}
          value={minEnrollments}
          onChange={(event) => setMinEnrollments(event.target.value)}
        />
      </FormField>
      {(classTypes.length > 0 || forNewType) && (
        <fieldset className="flex flex-col gap-2">
          <legend>{t('Includes')}</legend>
          <p className="text-body-sm text-muted-foreground">
            {forNewType ? t('The new class type, and any other you tick.') : t('No box ticked: every class.')}
          </p>
          {forNewType && (
            <div className="flex items-center gap-2">
              <Checkbox id={`${id}-type-new`} checked disabled />
              <Label htmlFor={`${id}-type-new`}>{t('{name} (new)', { name: forNewType.name })}</Label>
            </div>
          )}
          {classTypes.map((type) => (
            <div key={type.id} className="flex items-center gap-2">
              <Checkbox
                id={`${id}-type-${type.id}`}
                checked={typeIds.includes(type.id)}
                onCheckedChange={(checked) =>
                  setTypeIds(checked ? [...typeIds, type.id] : typeIds.filter((each) => each !== type.id))
                }
              />
              <Label htmlFor={`${id}-type-${type.id}`}>{type.name}</Label>
            </div>
          ))}
        </fieldset>
      )}
      <FormField id={`${id}-description`} label={t('Description (optional)')}>
        <Textarea
          id={`${id}-description`}
          value={description}
          maxLength={CLASS_TEXT_MAX_LENGTH}
          onChange={(event) => setDescription(event.target.value)}
        />
      </FormField>
      {plan && (
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={`${id}-active`}>{t('On sale')}</Label>
          <Switch id={`${id}-active`} checked={isActive} onCheckedChange={setIsActive} />
        </div>
      )}
    </DialogView>
  )
}
