import { PlusIcon, XIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { toast } from 'sonner'

import { DateRangePicker } from '@/shared/components/date-picker'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { TimeSelect } from '@/shared/components/time-select'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { t } from '@/shared/i18n'
import { windowsError } from '@/shared/lib'

import { useSetScheduleOverrides } from '../api/tenant-mutations'
import {
  OVERRIDE_REASON_MAX_LENGTH,
  windowsAfterPick,
  type DayWindow,
} from '../model/schedule-override'

type Kind = 'CLOSED' | 'HOURS'

const KIND_LABELS: Record<Kind, string> = { CLOSED: t('Closed all day'), HOURS: t('Open at its own hours') }

interface ScheduleOverrideViewProps {
  today: string // in the business's zone: no date before it can change
  day?: string // the day picked on the calendar
  span?: { start: string; end: string } // HH:MM: the time picked on that day
  windowsOn?: (day: string) => DayWindow[] | undefined // the day's hours now, where they are known
  // What those dates already hold, which the page knows; closed: nothing opens on them
  renderImpact?: (from: string, to: string, closed: boolean) => ReactNode
  onClose: () => void
}

// What the "holidays and special hours" dialog holds: close some dates, or open them at their own hours. A time picked
// on the calendar starts from that day's hours with it blocked out, or added if the business was closed then
export function ScheduleOverrideView({
  today,
  day,
  span,
  windowsOn,
  renderImpact,
  onClose,
}: ScheduleOverrideViewProps) {
  const id = useId()
  const [from, setFrom] = useState(day ?? today)
  const [to, setTo] = useState<string | undefined>(day ?? today)
  const [kind, setKind] = useState<Kind>(span ? 'HOURS' : 'CLOSED')
  const [windows, setWindows] = useState<DayWindow[]>(() =>
    span ? windowsAfterPick((day && windowsOn?.(day)) || [], span.start, span.end) : [{ start: '09:00', end: '13:00' }],
  )
  const [reason, setReason] = useState('')
  const [formError, setFormError] = useState<string>()
  const set = useSetScheduleOverrides()
  const last = to ?? from // a range still open at its end is one day

  function handleSubmit() {
    // Hours with every window blocked out are a closed day
    const chosen = kind === 'CLOSED' ? [] : windows
    const problem = windowsError(chosen)
    if (problem) return setFormError(problem)
    setFormError(undefined)
    set.mutate(
      { from_day: from, to_day: last, windows: chosen, reason: reason.trim() || null },
      {
        onSuccess: () => {
          toast.success(t('Hours saved for those dates'))
          onClose()
        },
        onError: (error) => setFormError(error.message),
      },
    )
  }

  function setWindow(index: number, changes: Partial<DayWindow>) {
    setWindows(windows.map((window, at) => (at === index ? { ...window, ...changes } : window)))
  }

  return (
    <DialogView
      title={t('Holidays and special hours')}
      description={t('These dates stop following the week\'s hours. Classes don\'t meet on a closed date.')}
      onCancel={onClose}
      error={formError}
      submit={{ label: t('Save'), pendingLabel: t('Saving…'), isPending: set.isPending, onSubmit: handleSubmit }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-days`}>{t('Dates')}</Label>
        <DateRangePicker
          id={`${id}-days`}
          value={{ from, to }}
          onChange={(range) => {
            setFrom(range.from ?? today)
            setTo(range.to)
          }}
        />
      </div>
      <LabelledSelect
        id={`${id}-kind`}
        label={t('Those days the business is')}
        value={kind}
        options={KIND_LABELS}
        onChange={setKind}
        className="w-full"
      />
      {kind === 'HOURS' && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-label">{t('Open')}</legend>
          {windows.length === 0 && <p className="text-body-sm text-muted-foreground">{t('No hours left: closed all day.')}</p>}
          {windows.map((window, index) => (
            <div key={index} className="flex items-center gap-2">
              <TimeSelect
                aria-label={t('Opening {number}, from', { number: index + 1 })}
                step={15}
                value={window.start}
                onChange={(start) => setWindow(index, { start })}
              />
              <span aria-hidden="true">–</span>
              <TimeSelect
                aria-label={t('Opening {number}, until', { number: index + 1 })}
                step={15}
                value={window.end}
                onChange={(end) => setWindow(index, { end })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t('Remove opening {number}', { number: index + 1 })}
                onClick={() => setWindows(windows.filter((_, at) => at !== index))}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setWindows([...windows, { start: '15:00', end: '18:00' }])}
          >
            <PlusIcon aria-hidden="true" />
            {t('Add an opening')}
          </Button>
        </fieldset>
      )}
      <FormField id={`${id}-reason`} label={t('Why (your team reads it, optional)')}>
        <Input
          id={`${id}-reason`}
          value={reason}
          maxLength={OVERRIDE_REASON_MAX_LENGTH}
          placeholder={t('Navidad')}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
      {renderImpact?.(from, last, kind === 'CLOSED' || windows.length === 0)}
    </DialogView>
  )
}
