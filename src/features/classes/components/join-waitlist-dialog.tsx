import { useId, useState } from 'react'
import { toast } from 'sonner'

import { ClientPicker, type Client } from '@/features/clients'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'

import { useJoinWaitlist } from '../api/classes-mutations'
import { MAX_SEATS_PER_ENROLLMENT, type Plan, type Slot } from '../model/classes'

const THAT_DAY = 'DAY'

interface JoinWaitlistDialogProps {
  slot: Slot
  day: string
  plans: Plan[]
  onClose: () => void
}

// Puts a client in line for a full class (a call, a walk-in): the first in line is offered the next seat that frees.
// "That day only" waits for this one class; a plan waits for its whole period
export function JoinWaitlistDialog({ slot, day, plans, onClose }: JoinWaitlistDialogProps) {
  const id = useId()
  const onSale = plans.filter((plan) => plan.is_active && plan.kind === 'FIXED_SLOTS')
  const [client, setClient] = useState<Client | null>(null)
  const [planId, setPlanId] = useState(THAT_DAY)
  const [seats, setSeats] = useState('1')
  const [formError, setFormError] = useState<string>()
  const join = useJoinWaitlist()
  const options = { [THAT_DAY]: 'That day only', ...Object.fromEntries(onSale.map((plan) => [plan.id, plan.name])) }

  function handleSubmit() {
    const count = Number(seats)
    if (!client) return setFormError('Choose the client')
    if (!Number.isInteger(count) || count < 1 || count > MAX_SEATS_PER_ENROLLMENT) {
      return setFormError(`From 1 to ${MAX_SEATS_PER_ENROLLMENT} seats`)
    }
    setFormError(undefined)
    join.mutate(
      { client_id: client.id, slot_id: slot.id, plan_id: planId === THAT_DAY ? null : planId, day, seats: count },
      {
        onSuccess: () => {
          toast.success('The client is in line')
          onClose()
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title="Put a client in line"
          description="They get the next seat that frees. A seat offered is held for them for 24 hours."
          onCancel={onClose}
          error={formError}
          submit={{ label: 'Put in line', pendingLabel: 'Saving…', isPending: join.isPending, onSubmit: handleSubmit }}
        >
          <ClientPicker value={client} onChange={setClient} />
          <LabelledSelect
            id={`${id}-plan`}
            label="Waiting for"
            value={planId}
            options={options}
            onChange={setPlanId}
            className="w-full"
          />
          <FormField id={`${id}-seats`} label="Seats">
            <Input
              id={`${id}-seats`}
              type="number"
              min={1}
              max={MAX_SEATS_PER_ENROLLMENT}
              value={seats}
              onChange={(event) => setSeats(event.target.value)}
            />
          </FormField>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
