import { PencilIcon, PlusIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { TimeSelect } from '@/shared/components/time-select'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'
import { windowsLabel, type TimeWindow } from '@/shared/lib'

import { useReplaceHours } from '../api/knowledge-mutations'
import {
  DAYS,
  checkHours,
  hoursDraftOf,
  hoursInput,
  type HoursDraft,
} from '../model/hours-form'
import type { OpeningWindow } from '../model/knowledge'
import { DocumentSection } from './document-section'

interface HoursSectionProps {
  hours: OpeningWindow[]
  canManage: boolean
  flat?: boolean // in the calendar's panel
}

// The week's opening hours: the ones the agent quotes and the appointments calendar shades. The whole week is saved at
// once; a window past midnight is two
export function HoursSection({ hours, canManage, flat }: HoursSectionProps) {
  const [draft, setDraft] = useState<HoursDraft>()
  const replace = useReplaceHours()
  const week = hoursDraftOf(hours)
  const errors = draft ? checkHours(draft) : {}

  function handleSave() {
    if (!draft || Object.keys(errors).length > 0) return
    replace.mutate(hoursInput(draft), {
      onSuccess: () => setDraft(undefined),
      onError: (error) => toast.error(error.message),
    })
  }

  function setDay(day: number, windows: TimeWindow[]) {
    if (draft) setDraft({ ...draft, [day]: windows })
  }

  return (
    <DocumentSection
      flat={flat}
      title={t('Opening hours')}
      description={t('When clients can come. Appointments can only be booked inside them.')}
      action={
        canManage &&
        !draft && (
          <Button type="button" variant="outline" size="sm" onClick={() => setDraft(hoursDraftOf(hours))}>
            <PencilIcon aria-hidden="true" />
            {t('Edit')}
          </Button>
        )
      }
    >
      {draft ? (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col divide-y">
            {DAYS.map(({ day, name }) => (
              <li key={day} className="flex flex-wrap items-start gap-x-4 gap-y-2 py-2">
                <span className="w-24 pt-1.5 font-medium">{name}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  {draft[day].length === 0 && <span className="pt-1.5 text-body-sm text-muted-foreground">{t('Closed')}</span>}
                  {draft[day].map((window, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <TimeSelect
                        aria-label={t('{name}, window {number}, opens', { name, number: index + 1 })}
                        className="w-24"
                        value={window.start}
                        onChange={(start) => setDay(day, draft[day].map((kept, at) => (at === index ? { ...kept, start } : kept)))}
                      />
                      <span aria-hidden="true">–</span>
                      <TimeSelect
                        aria-label={t('{name}, window {number}, closes', { name, number: index + 1 })}
                        className="w-24"
                        value={window.end}
                        onChange={(end) => setDay(day, draft[day].map((kept, at) => (at === index ? { ...kept, end } : kept)))}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t('Remove {name}, window {number}', { name, number: index + 1 })}
                        onClick={() => setDay(day, draft[day].filter((_, at) => at !== index))}
                      >
                        <XIcon aria-hidden="true" />
                      </Button>
                    </div>
                  ))}
                  {errors[day] && (
                    <p role="alert" className="text-body-sm text-destructive">
                      {errors[day]}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDay(day, [...draft[day], nextWindow(draft[day])])}
                >
                  <PlusIcon aria-hidden="true" />
                  {t('Add hours')}
                </Button>
              </li>
            ))}
          </ul>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={replace.isPending} onClick={() => setDraft(undefined)}>
              {t('Cancel')}
            </Button>
            <Button writes type="button" disabled={replace.isPending || Object.keys(errors).length > 0} onClick={handleSave}>
              {replace.isPending ? t('Saving…') : t('Save')}
            </Button>
          </div>
        </div>
      ) : hours.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{t('No hours yet.')}</p>
      ) : (
        <dl className="grid gap-x-4 gap-y-2 text-body-sm sm:grid-cols-[8rem_1fr]">
          {DAYS.map(({ day, name }) => (
            <div key={day} className="contents">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="tabular-nums">{windowsLabel(week[day])}</dd>
            </div>
          ))}
        </dl>
      )}
    </DocumentSection>
  )
}

// A new window starts where the day's last one ends, or at nine
function nextWindow(windows: TimeWindow[]): TimeWindow {
  const last = windows.at(-1)
  if (!last) return { start: '09:00', end: '17:00' }
  return last.end < '18:00' ? { start: last.end, end: '18:00' } : { start: '19:00', end: '23:59' }
}
