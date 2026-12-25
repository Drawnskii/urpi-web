import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'

import { useAddClassType, useAddPlan, useChangePlan } from '../api/classes-mutations'
import { CLASS_NAME_MAX_LENGTH, planWithClassType, type ClassType, type Plan, type PlanInput } from '../model/classes'
import { PlanForm } from './plan-form'

// The plan choice that isn't one of the plans on sale: none, or the one filled in here and not saved yet
const NO_PLAN = 'none'
const NEW_PLAN = 'new'

interface ClassTypeFormProps {
  classTypes: ClassType[]
  plans: Plan[]
  onAdded: (classType: ClassType) => void
  onCancel: () => void
  onBack?: () => void // opened from another dialog's view: the way back to it
}

// A dialog's view to add something the business teaches, and say which plan sells it: one on sale, or a new one filled
// in as a further view. Nothing is saved until the type is
export function ClassTypeForm({ classTypes, plans, onAdded, onCancel, onBack }: ClassTypeFormProps) {
  const id = useId()
  const [name, setName] = useState('')
  const [planId, setPlanId] = useState(NO_PLAN)
  const [draft, setDraft] = useState<PlanInput>()
  const [isAddingPlan, setIsAddingPlan] = useState(false) // the dialog shows the plan's form in this one's place
  const [formError, setFormError] = useState<string>()
  const add = useAddClassType()
  const addPlan = useAddPlan()
  const changePlan = useChangePlan()
  const onSale = plans.filter((plan) => plan.is_active)
  const plan = onSale.find((each) => each.id === planId)

  function planNote() {
    if (planId === NEW_PLAN) return t('Saved together with the class type.')
    if (plan?.class_type_ids.length === 0) return t('{name} includes every class, this one too.', { name: plan.name })
    if (plan) return t('{name} will include it too.', { name: plan.name })
    const hasCatchAll = onSale.some((each) => each.class_type_ids.length === 0)
    if (hasCatchAll) return t('Plans that include every class will include it.')
    return t('No plan includes it yet: without one, nobody can be enrolled in its classes.')
  }

  async function includeInPlan(classTypeId: string) {
    if (planId === NEW_PLAN && draft) {
      await addPlan.mutateAsync({ ...draft, class_type_ids: [...draft.class_type_ids, classTypeId] })
      return
    }
    const change = plan && planWithClassType(plan, classTypeId)
    if (change) await changePlan.mutateAsync(change)
  }

  async function handleSubmit() {
    if (!name.trim()) return setFormError(t('Write what is taught'))
    setFormError(undefined)
    let added: ClassType
    try {
      added = await add.mutateAsync({ name: name.trim(), description: null })
    } catch (error) {
      return setFormError((error as Error).message)
    }
    try {
      await includeInPlan(added.id)
    } catch (error) {
      // The type is saved: trying again would add it twice
      toast.error(t('{name} was added, but not to the plan: {message}', { name: added.name, message: (error as Error).message }))
    }
    onAdded(added)
  }

  if (isAddingPlan) {
    const back = () => setIsAddingPlan(false)
    return (
      <PlanForm
        classTypes={classTypes}
        forNewType={{
          name: name.trim() || t('This class type'),
          draft,
          onFilled: (input) => {
            setDraft(input)
            setPlanId(NEW_PLAN)
            back()
          },
        }}
        onBack={back}
        onCancel={back}
      />
    )
  }

  return (
    <DialogView
      title={t('Add a class type')}
      description={t('Something the business teaches. Its classes and plans are of it.')}
      onBack={onBack}
      onCancel={onCancel}
      error={formError}
      submit={{
        label: t('Add'),
        pendingLabel: t('Adding…'),
        isPending: add.isPending || addPlan.isPending || changePlan.isPending,
        onSubmit: () => void handleSubmit(),
      }}
    >
      <FormField id={`${id}-name`} label={t('Name')}>
        <Input
          id={`${id}-name`}
          placeholder={t('Bachata')}
          value={name}
          maxLength={CLASS_NAME_MAX_LENGTH}
          onChange={(event) => setName(event.target.value)}
        />
      </FormField>
      <LabelledSelect
        id={`${id}-plan`}
        label={t('Plan that includes it (optional)')}
        value={planId}
        options={{
          [NO_PLAN]: t('None for now'),
          ...Object.fromEntries(onSale.map((each) => [each.id, each.name])),
          ...(draft && { [NEW_PLAN]: t('{name} (new)', { name: draft.name }) }),
        }}
        onChange={setPlanId}
        action={{ label: draft ? t('Change the new plan') : t('Add a plan'), onSelect: () => setIsAddingPlan(true) }}
        className="w-full"
      />
      <p className="-mt-2 text-body-sm text-muted-foreground">{planNote()}</p>
    </DialogView>
  )
}
