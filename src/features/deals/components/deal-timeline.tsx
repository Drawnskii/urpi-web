import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { formatDateTime } from '@/shared/lib'

import { useAddDealNote } from '../api/deal-mutations'
import { dealQueries } from '../api/deal-queries'
import { useMembers } from '../hooks/use-members'
import { NOTE_MAX_LENGTH, type DealSource, type Stage } from '../model/deal'
import { activityActor, activityDetail, describeActivity } from '../model/deal-activity'

interface DealTimelineProps {
  dealId: string
  source: DealSource // who opened the deal: the assistant's lines have no member
  stages: Stage[]
}

// What happened to a deal, oldest first, and a note to add
export function DealTimeline({ dealId, source, stages }: DealTimelineProps) {
  const { data: lines, isPending, isError } = useQuery(dealQueries.activities(dealId))
  const { fullName } = useMembers()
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
        Timeline
      </h3>
      {isPending && <p className="text-body-sm text-muted-foreground">Loading…</p>}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          The timeline could not be loaded.
        </p>
      )}
      <ol className="flex flex-col gap-3">
        {lines?.map((line) => {
          const detail = activityDetail(line)

          return (
            <li key={line.id} className="flex flex-col gap-0.5 border-l-2 pl-3">
              <p className={line.kind === 'NOTE' ? 'whitespace-pre-wrap' : 'font-medium'}>
                {describeActivity(line, stages.find((stage) => stage.id === line.stage_id)?.name ?? 'a stage')}
              </p>
              {detail && <p className="text-body-sm whitespace-pre-wrap">{detail}</p>}
              <p className="text-body-sm text-muted-foreground">
                {activityActor(line, source) ?? fullName(line.member_id)} ·{' '}
                <time dateTime={line.created_at}>{formatDateTime(line.created_at)}</time>
              </p>
            </li>
          )
        })}
      </ol>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <Label htmlFor="deal-note">Add a note</Label>
        <Textarea
          id="deal-note"
          value={note}
          maxLength={NOTE_MAX_LENGTH}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What was said, what comes next"
        />
        {error && (
          <p role="alert" className="text-body-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="sm" className="self-end" disabled={addNote.isPending || !note.trim()}>
          {addNote.isPending ? 'Adding…' : 'Add note'}
        </Button>
      </form>
    </section>
  )
}
