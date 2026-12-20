import { useQuery } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'

import { ANNOUNCEMENT_LEVELS, type AnnouncementLevel } from '@/features/announcements'
import { DatePicker } from '@/shared/components/date-picker'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { TimeSelect } from '@/shared/components/time-select'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Textarea } from '@/shared/components/ui/textarea'
import { formatDateTime, toLocalDay } from '@/shared/lib'

import { useEndAnnouncement, usePublishAnnouncement } from '../api/platform-mutations'
import { platformQueries } from '../api/platform-queries'
import {
  ANNOUNCEMENT_MAX_LENGTH,
  NOTICE_DURATIONS,
  noticeStatus,
  noticeWindow,
  type NoticeDuration,
} from '../model/config'

// The notice to every business: its words, how loud, when it starts (now, or a day and a time) and how long it shows
function PublishForm() {
  const publish = usePublishAnnouncement()
  const [message, setMessage] = useState('')
  const [level, setLevel] = useState<AnnouncementLevel>('INFO')
  const [day, setDay] = useState('')
  const [time, setTime] = useState('09:00')
  const [duration, setDuration] = useState<NoticeDuration>('180')
  const [today] = useState(() => toLocalDay(new Date().toISOString())) // a notice can't start in the past

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = message.trim()
    if (!text) return
    publish.mutate(
      { message: text, level, ...noticeWindow(day, time, duration) },
      {
        onSuccess: () => {
          setMessage('')
          setDay('')
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <FormField id="notice-message" label="Message" hint={`${message.length} / ${ANNOUNCEMENT_MAX_LENGTH}. Every business sees it above its pages.`}>
        <Textarea
          id="notice-message"
          aria-describedby="notice-message-note"
          maxLength={ANNOUNCEMENT_MAX_LENGTH}
          placeholder="Mantenimiento programado hoy a las 22:00. El servicio puede pausarse unos minutos."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </FormField>
      <div className="flex flex-wrap items-end gap-3">
        <LabelledSelect id="notice-level" label="Level" value={level} options={ANNOUNCEMENT_LEVELS} onChange={setLevel} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="notice-day" className="text-body-sm font-medium">
            Starts
          </label>
          <div className="flex items-center gap-2">
            <DatePicker id="notice-day" value={day} onChange={setDay} min={today} placeholder="Now" clearable />
            {day && <TimeSelect aria-label="Start time" value={time} onChange={setTime} step={30} />}
          </div>
        </div>
        <LabelledSelect id="notice-duration" label="Shows for" value={duration} options={NOTICE_DURATIONS} onChange={setDuration} />
        <Button type="submit" disabled={publish.isPending || !message.trim()}>
          {publish.isPending ? 'Publishing…' : 'Publish'}
        </Button>
      </div>
      {publish.isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {publish.error.message}
        </p>
      )}
    </form>
  )
}

// The newest notices, over or not: what is showing can be taken down
function Notices() {
  const { data: notices, isPending, isError } = useQuery(platformQueries.announcements())
  const end = useEndAnnouncement()

  if (isPending) return <Skeleton aria-hidden="true" className="h-24 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The notices could not be loaded. Try again.
      </p>
    )
  }
  if (notices.length === 0) return <p className="text-body-sm text-muted-foreground">Nothing has been published yet.</p>

  return (
    <ul className="flex flex-col gap-2">
      {notices.map((notice) => {
        const status = noticeStatus(notice)
        return (
          <li key={notice.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body">{notice.message}</span>
              <span className="text-body-sm text-muted-foreground">
                {formatDateTime(notice.starts_at)}
                {notice.ends_at ? ` – ${formatDateTime(notice.ends_at)}` : ' – until taken down'} · {notice.created_by}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={status === 'Showing' ? 'default' : 'secondary'}>{notice.level === 'WARNING' && status !== 'Over' ? `${status} · warning` : status}</Badge>
              {status !== 'Over' && (
                <Button type="button" variant="outline" size="sm" disabled={end.isPending} onClick={() => end.mutate(notice.id)}>
                  Take down
                </Button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function AnnouncementManager() {
  return (
    <div className="flex flex-col gap-3">
      <PublishForm />
      <Notices />
    </div>
  )
}
