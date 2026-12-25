import { PlusIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { ClientPicker, NewClientForm, type Client } from '@/features/clients'
import { DialogView } from '@/shared/components/dialog-view'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { t } from '@/shared/i18n'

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
  const [isAddingClient, setIsAddingClient] = useState(false) // the dialog shows the prospect's form in place of the deal's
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
      setIsAddingClient(false)
      setPicked(null)
      setStageId(undefined)
      setDraft(emptyDraft)
      setErrors({})
      setClientError(undefined)
      setFormError(undefined)
      addDeal.reset()
    }
  }

  function handleProspectAdded(client: Client) {
    setPicked(client)
    setClientError(undefined)
    setIsAddingClient(false)
  }

  function handleSubmit() {
    const found = validateDraft(draft)
    setErrors(found)
    setFormError(undefined)
    setClientError(clientId ? undefined : t('Choose who the deal is with'))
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
            {t('Add deal')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        {isAddingClient ? (
          <NewClientForm
            onBack={() => setIsAddingClient(false)}
            onCancel={() => setIsAddingClient(false)}
            onAdded={handleProspectAdded}
          />
        ) : (
          <DialogView
            title={t('Add a deal')}
            description={t('A chance of a sale. It starts at the bottom of the stage you pick.')}
            onCancel={() => handleOpenChange(false)}
            error={formError}
            submit={{ label: t('Add deal'), pendingLabel: t('Adding…'), isPending: addDeal.isPending, onSubmit: handleSubmit }}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-client`}>{t('Client')}</Label>
              {lead ? (
                <p id={`${id}-client`} className="text-body">
                  {lead.clientLabel}
                </p>
              ) : (
                <ClientPicker
                  id={`${id}-client`}
                  value={picked}
                  onChange={setPicked}
                  onAddProspect={() => setIsAddingClient(true)}
                />
              )}
              {clientError && <p className="text-body-sm text-destructive">{clientError}</p>}
            </div>
            <DealDetailsFields draft={draft} errors={errors} onChange={setDraft} />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-stage`}>{t('Stage')}</Label>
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
          </DialogView>
        )}
      </DialogContent>
    </Dialog>
  )
}
