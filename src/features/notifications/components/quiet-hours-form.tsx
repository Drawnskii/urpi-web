import { useSuspenseQuery } from '@tanstack/react-query'
import { useId, useState, type SubmitEvent } from 'react'

import { TimeSelect } from '@/shared/components/time-select'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { t } from '@/shared/i18n'

import { useChangeQuietHours } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import { checkQuietHours, endsNextDay, type QuietHours } from '../model/notification'

// What the fields offer a member who has none yet
const SUGGESTED: QuietHours = { start: '22:00', end: '07:00' }

export function QuietHoursForm() {
  const { data: settings } = useSuspenseQuery(notificationQueries.settings())
  const saved = settings.quiet_hours
  const changeQuietHours = useChangeQuietHours()
  const [values, setValues] = useState(saved ?? SUGGESTED)
  const [error, setError] = useState<string>()
  const id = useId()
  const isUnchanged = saved?.start === values.start && saved.end === values.end
  const shownError = error ?? changeQuietHours.error?.message

  function handleChange(field: keyof QuietHours, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setError(undefined)
    changeQuietHours.reset()
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkQuietHours(values)
    setError(found)
    if (!found) changeQuietHours.mutate(values)
  }

  function handleTurnOff() {
    setError(undefined)
    changeQuietHours.mutate(null)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <output className="block">
        {saved ? t('On from {start} to {end}, {timezone} time.', { start: saved.start, end: saved.end, timezone: settings.timezone }) : t('Off.')}
      </output>
      <div className="flex flex-wrap items-end gap-3">
        {(['start', 'end'] as const).map((field) => (
          <div key={field} className="flex flex-col gap-1">
            <Label htmlFor={`${id}-${field}`}>{field === 'start' ? t('From') : t('To')}</Label>
            <TimeSelect
              id={`${id}-${field}`}
              value={values[field]}
              onChange={(time) => handleChange(field, time)}
              aria-invalid={Boolean(shownError)}
              aria-describedby={shownError ? `${id}-error` : undefined}
            />
          </div>
        ))}
        <Button type="submit" disabled={changeQuietHours.isPending || isUnchanged}>
          {saved ? t('Save hours') : t('Turn on')}
        </Button>
        {saved && (
          <Button type="button" variant="ghost" disabled={changeQuietHours.isPending} onClick={handleTurnOff}>
            {t('Turn off')}
          </Button>
        )}
      </div>
      {endsNextDay(values) && (
        <p className="text-body-sm text-muted-foreground">{t('Overnight: {end} is the next day.', { end: values.end })}</p>
      )}
      {shownError && (
        <p id={`${id}-error`} role="alert" className="text-body-sm text-destructive">
          {shownError}
        </p>
      )}
    </form>
  )
}
