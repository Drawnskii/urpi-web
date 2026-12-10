import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Switch } from '@/shared/components/ui/switch'

import { useAddClassType, useChangeClassType } from '../api/classes-mutations'
import { CLASS_NAME_MAX_LENGTH, type ClassType } from '../model/classes'

interface ClassTypesDialogProps {
  classTypes: ClassType[]
  onClose: () => void
}

// What the business teaches (bachata, yoga, English): the timetable's classes are of a class type. A type switched off
// takes no new classes; the ones it has stay
export function ClassTypesDialog({ classTypes, onClose }: ClassTypesDialogProps) {
  const id = useId()
  const [name, setName] = useState('')
  const [formError, setFormError] = useState<string>()
  const add = useAddClassType()

  function handleAdd() {
    if (!name.trim()) return setFormError('Write what is taught')
    setFormError(undefined)
    add.mutate(
      { name: name.trim(), description: null },
      { onSuccess: () => setName(''), onError: (error) => setFormError(error.message) },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Class types"
          description="What is taught. Add one before adding classes to the timetable."
          onCancel={onClose}
          cancelLabel="Close"
          error={formError}
        >
          <ul className="flex flex-col gap-2">
            {classTypes.map((type) => (
              <ClassTypeRow key={type.id} classType={type} />
            ))}
            {classTypes.length === 0 && <li className="text-body-sm text-muted-foreground">None yet.</li>}
          </ul>
          <div className="flex gap-2">
            <Input
              id={`${id}-name`}
              aria-label="A new class type"
              placeholder="Bachata"
              value={name}
              maxLength={CLASS_NAME_MAX_LENGTH}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleAdd()
                }
              }}
            />
            <Button type="button" disabled={add.isPending} onClick={handleAdd}>
              Add
            </Button>
          </div>
        </DialogView>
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
        aria-label={`Name of ${classType.name}`}
        value={name}
        maxLength={CLASS_NAME_MAX_LENGTH}
        onChange={(event) => setName(event.target.value)}
        onBlur={() => name.trim() && name.trim() !== classType.name && save({ name: name.trim(), is_active: classType.is_active })}
      />
      <Switch
        aria-label={`${classType.name} takes new classes`}
        checked={classType.is_active}
        disabled={change.isPending}
        onCheckedChange={(isActive) => save({ name: classType.name, is_active: isActive })}
      />
    </li>
  )
}
