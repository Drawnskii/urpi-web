import { PlusIcon } from 'lucide-react'
import { useId, useState, type ReactNode, type SubmitEvent } from 'react'

import { ClientPicker, type Client } from '@/features/clients'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'

import { useAddDeal } from '../api/deal-mutations'
import type { Deal, Stage } from '../model/deal'
import { emptyDraft, hasErrors, inputOf, validateDraft, type DealDraft, type DealDraftErrors } from '../model/deal-form'
import { DealDetailsFields } from './deal-details-fields'

interface AddDealDialogProps {
  stages: Stage[]
  lead?: { clientId: string; clientLabel: string; chatId: string } // a chat's: its client, and the chat itself
  trigger?: ReactNode // the button that opens it; "Add deal" without one
  onAdded?: (deal: Deal) => void
}

// "Add deal": for a client who wrote, or a prospect found elsewhere (the picker adds them). From a chat, with
// the client and the chat given, there's nobody to pick
export function AddDealDialog({ stages, lead, trigger, onAdded }: AddDealDialogProps) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [picked, setPicked] = useState<Client | null>(null)
  const clientId = lead?.clientId ?? picked?.id
  const [stageId, setStageId] = useState<string>()
  const [draft, setDraft] = useState<DealDraft>(emptyDraft)
  const [errors, setErrors] = useState<DealDraftErrors>({})
  const [clientError, setClientError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const addDeal = useAddDeal()

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) {
      setPicked(null)
      setStageId(undefined)
      setDraft(emptyDraft)
      setErrors({})
      setClientError(undefined)
      setFormError(undefined)
      addDeal.reset()
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateDraft(draft)
    setErrors(found)
    setFormError(undefined)
    setClientError(clientId ? undefined : 'Choose who the deal is with')
    if (!clientId || hasErrors(found)) return

    addDeal.mutate(
      { ...inputOf(draft), client_id: clientId, stage_id: stageId ?? null, chat_id: lead?.chatId },
      {
        onSuccess: (deal) => {
          handleOpenChange(false)
          onAdded?.(deal)
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <PlusIcon aria-hidden="true" />
            Add deal
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Add a deal</DialogTitle>
            <DialogDescription>A chance of a sale. It starts at the bottom of the stage you pick.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-client`}>Client</Label>
            {lead ? (
              <p id={`${id}-client`} className="text-body">
                {lead.clientLabel}
              </p>
            ) : (
              <ClientPicker id={`${id}-client`} value={picked} onChange={setPicked} />
            )}
            {clientError && <p className="text-body-sm text-destructive">{clientError}</p>}
          </div>
          <DealDetailsFields draft={draft} errors={errors} onChange={setDraft} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-stage`}>Stage</Label>
            <Select value={stageId ?? stages[0]?.id} onValueChange={setStageId}>
              <SelectTrigger id={`${id}-stage`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stages.map((stage) => (
                  <SelectItem key={stage.id} value={stage.id}>
                    {stage.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {formError && (
            <p role="alert" className="text-body-sm text-destructive">
              {formError}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addDeal.isPending}>
              {addDeal.isPending ? 'Adding…' : 'Add deal'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
