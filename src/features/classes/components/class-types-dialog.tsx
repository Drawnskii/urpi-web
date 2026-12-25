import { useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'

import { useChangeClassType } from '../api/classes-mutations'
import { CLASS_NAME_MAX_LENGTH, type ClassType, type Plan } from '../model/classes'
import { ClassTypeForm } from './class-type-form'

interface ClassTypesDialogProps {
  classTypes: ClassType[]
  plans: Plan[]
  onClose: () => void
}

// What the business teaches (bachata, yoga, English): the timetable's classes are of a class type. A type switched off
// takes no new classes; the ones it has stay
export function ClassTypesDialog({ classTypes, plans, onClose }: ClassTypesDialogProps) {
  const [isAdding, setIsAdding] = useState(false)
  const back = () => setIsAdding(false)

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {isAdding ? (
          <ClassTypeForm classTypes={classTypes} plans={plans} onBack={back} onCancel={back} onAdded={back} />
        ) : (
          <DialogView
            title={t('Class types')}
            description={t('What is taught. Add one before adding classes to the timetable.')}
            onCancel={onClose}
            cancelLabel={t('Close')}
            submit={{ label: t('Add a class type'), onSubmit: () => setIsAdding(true) }}
          >
            <ul className="flex flex-col gap-2">
              {classTypes.map((type) => (
                <ClassTypeRow key={type.id} classType={type} />
              ))}
              {classTypes.length === 0 && <li className="text-body-sm text-muted-foreground">{t('None yet.')}</li>}
            </ul>
          </DialogView>
        )}
      </DialogContent>
    </Dialog>
  )
}

// Its name is saved when the field loses focus; the switch saves at once
function ClassTypeRow({ classType }: { classType: ClassType }) {
  const [name, setName] = useState(classType.name)
  const change = useChangeClassType()

  function save(next: { name: string; is_active: boolean }) {
    change.mutate(
      { classTypeId: classType.id, description: classType.description, ...next },
      {
        onError: (error) => {
          setName(classType.name)
          toast.error(error.message)
        },
      },
    )
  }

  return (
    <li className="flex items-center gap-3">
      <Input
        aria-label={t('Name of {name}', { name: classType.name })}
        value={name}
        maxLength={CLASS_NAME_MAX_LENGTH}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault() // it would press the dialog's action
          event.currentTarget.blur()
        }}
        onBlur={() => name.trim() && name.trim() !== classType.name && save({ name: name.trim(), is_active: classType.is_active })}
      />
      <Switch
        aria-label={t('{name} takes new classes', { name: classType.name })}
        checked={classType.is_active}
        disabled={change.isPending}
        onCheckedChange={(isActive) => save({ name: classType.name, is_active: isActive })}
      />
    </li>
  )
}
