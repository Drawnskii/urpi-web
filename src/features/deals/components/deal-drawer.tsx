import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { chatQueries } from '@/features/chats'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { ScrollArea } from '@/shared/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { useWriteLock } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { useChangeDeal } from '../api/deal-mutations'
import { useDealMove } from '../hooks/use-deal-move'
import { dealClientLabel, type Deal, type Stage } from '../model/deal'
import { dealSourceLabel } from '../model/deal-activity'
import { draftOf, hasErrors, inputOf, validateDraft, type DealDraft, type DealDraftErrors } from '../model/deal-form'
import { DealDetailsFields } from './deal-details-fields'
import { DealTimeline } from './deal-timeline'

interface DealDrawerProps {
  deal: Deal
  stages: Stage[]
  onChange: (deal: Deal) => void // what the backend answered to a change or a move
  onClose: () => void
}

// One deal beside the board: who it's with, its stage and details to change, and its timeline with notes
export function DealDrawer({ deal, stages, onChange, onClose }: DealDrawerProps) {
  const [draft, setDraft] = useState<DealDraft>(() => draftOf(deal))
  const [errors, setErrors] = useState<DealDraftErrors>({})
  const [formError, setFormError] = useState<string>()
  const lock = useWriteLock()
  const changeDeal = useChangeDeal()
  const { request, isPending: isMoving, lostDialog } = useDealMove({ onMoved: onChange })
  const { data: chats } = useQuery(chatQueries.newestOfClients([deal.client_id]))
  const chat = chats?.get(deal.client_id)
  const sourceLabel = dealSourceLabel(deal.source)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateDraft(draft)
    setErrors(found)
    setFormError(undefined)
    if (hasErrors(found)) return
    changeDeal.mutate(
      { dealId: deal.id, input: inputOf(draft) },
      {
        onSuccess: (changed) => {
          onChange(changed)
          setDraft(draftOf(changed))
          toast.success(t('Deal saved'))
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  function handleStageChange(stageId: string) {
    const stage = stages.find((candidate) => candidate.id === stageId)
    if (stage && stage.id !== deal.stage_id) request({ deal, stage, index: null })
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{deal.title}</SheetTitle>
          <SheetDescription>
            {t('With {client}', { client: dealClientLabel(deal) })}
            {deal.client_name && deal.client_phone_number ? ` · ${deal.client_phone_number}` : ''}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-6 px-4 pb-6">
            {(chat || sourceLabel) && (
              <div className="flex flex-col items-start gap-2">
                {chat && (
                  <Button asChild variant="outline">
                    <Link to="/chats/$chatId" params={{ chatId: chat.id }}>
                      <MessageSquareIcon aria-hidden="true" />
                      {t('Open the chat')}
                    </Link>
                  </Button>
                )}
                {sourceLabel && (
                  <p className="text-body-sm text-muted-foreground">
                    {sourceLabel}
                    {deal.source_chat_id && deal.source_chat_id !== chat?.id && (
                      <>
                        {' · '}
                        <Link
                          to="/chats/$chatId"
                          params={{ chatId: deal.source_chat_id }}
                          className="text-foreground underline underline-offset-4"
                        >
                          {t('that chat')}
                        </Link>
                      </>
                    )}
                  </p>
                )}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="deal-stage">{t('Stage')}</Label>
              <Select value={deal.stage_id} onValueChange={handleStageChange} disabled={isMoving || lock !== null}>
                <SelectTrigger id="deal-stage" className="w-full">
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
              {deal.status === 'LOST' && deal.lost_reason && (
                <p className="text-body-sm text-muted-foreground">{t('Lost: {lost_reason}', { lost_reason: deal.lost_reason })}</p>
              )}
            </div>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <DealDetailsFields draft={draft} errors={errors} onChange={setDraft} />
              {formError && (
                <p role="alert" className="text-body-sm text-destructive">
                  {formError}
                </p>
              )}
              <Button type="submit" className="self-end" disabled={changeDeal.isPending}>
                {changeDeal.isPending ? t('Saving…') : t('Save')}
              </Button>
            </form>
            <DealTimeline dealId={deal.id} stages={stages} />
          </div>
        </ScrollArea>
        {lostDialog}
      </SheetContent>
    </Sheet>
  )
}
