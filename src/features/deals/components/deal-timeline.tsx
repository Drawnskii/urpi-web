import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { type FormEvent, useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useAddDealNote } from '../api/deal-mutations'
import { dealQueries } from '../api/deal-queries'
import { useMembers } from '../hooks/use-members'
import { NOTE_MAX_LENGTH, type Stage } from '../model/deal'
import {
  activityActor,
  activityDetail,
  changeLines,
  describeActivity,
  FORMER_MEMBER,
} from '../model/deal-activity'

interface DealTimelineProps {
  dealId: string
  stages: Stage[]
}

// What happened to a deal, oldest first: who did it, what changed and, for the assistant, why. And a note to add
export function DealTimeline({ dealId, stages }: DealTimelineProps) {
  const { data: lines, isPending, isError } = useQuery(dealQueries.activities(dealId))
  const { fullName } = useMembers()
  const stageName = (stageId: string | null) => stages.find((stage) => stage.id === stageId)?.name
  const [note, setNote] = useState('')
  const [error, setError] = useState<string>()
  const addNote = useAddDealNote(dealId)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!note.trim()) return
    setError(undefined)
    addNote.mutate(note.trim(), {
      onSuccess: () => setNote(''),
      onError: (failure) => setError(failure.message),
    })
  }

  return (
    <section aria-labelledby="deal-timeline" className="flex flex-col gap-3">
      <h3 id="deal-timeline" className="text-h4">
        {t('Timeline')}
      </h3>
      {isPending && <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('The timeline could not be loaded.')}
        </p>
      )}
      <ol className="flex flex-col gap-3">
        {lines?.map((line) => {
          const detail = activityDetail(line)
          const changes = changeLines(line, fullName)

          return (
            <li key={line.id} className="flex flex-col gap-0.5 border-l-2 pl-3">
              <p className={line.kind === 'NOTE' ? 'whitespace-pre-wrap' : 'font-medium'}>
                {describeActivity(line, stageName(line.stage_id), stageName(line.from_stage_id))}
              </p>
              {changes.map((change) => (
                <p key={change} className="text-body-sm">
                  {change}
                </p>
              ))}
              {detail && <p className="text-body-sm whitespace-pre-wrap">{detail}</p>}
              {line.reason && (
                <p className="text-body-sm whitespace-pre-wrap">
                  <span className="font-medium">{t('Why:')}{' '}</span>
                  {line.reason}
                </p>
              )}
              <p className="text-body-sm text-muted-foreground">
                {activityActor(line) ?? (line.member_id === null ? FORMER_MEMBER : fullName(line.member_id))} ·{' '}
                <time dateTime={line.created_at}>{formatDateTime(line.created_at)}</time>
                {line.chat_id && (
                  <>
                    {' · '}
                    <Link
                      to="/chats/$chatId"
                      params={{ chatId: line.chat_id }}
                      className="inline-flex items-center gap-1 text-foreground underline underline-offset-4"
                    >
                      <MessageSquareIcon aria-hidden="true" className="size-3" />
                      {t('Open in chat')}
                    </Link>
                  </>
                )}
              </p>
            </li>
          )
        })}
      </ol>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <Label htmlFor="deal-note">{t('Add a note')}</Label>
        <Textarea
          id="deal-note"
          value={note}
          maxLength={NOTE_MAX_LENGTH}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t('What was said, what comes next')}
        />
        {error && (
          <p role="alert" className="text-body-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="sm" className="self-end" disabled={addNote.isPending || !note.trim()}>
          {addNote.isPending ? t('Adding…') : t('Add note')}
        </Button>
      </form>
    </section>
  )
}
