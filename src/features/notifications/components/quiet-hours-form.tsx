import { useSuspenseQuery } from '@tanstack/react-query'
import { useId, useState, type SubmitEvent } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'

import { useChangeQuietHours } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import { checkQuietHours, endsNextDay, timeOptions, type QuietHours } from '../model/notification'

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
        {saved ? `On from ${saved.start} to ${saved.end}, ${settings.timezone} time.` : 'Off.'}
      </output>
      <div className="flex flex-wrap items-end gap-3">
        {(['start', 'end'] as const).map((field) => (
          <div key={field} className="flex flex-col gap-1">
            <Label htmlFor={`${id}-${field}`}>{field === 'start' ? 'From' : 'To'}</Label>
            <Select value={values[field]} onValueChange={(time) => handleChange(field, time)}>
              <SelectTrigger
                id={`${id}-${field}`}
                className="w-28"
                aria-invalid={Boolean(shownError)}
                aria-describedby={shownError ? `${id}-error` : undefined}
              >
                <SelectValue />
              </SelectTrigger>
              {/* min-w-0: the list's own minimum is wider than this trigger */}
              <SelectContent className="max-h-64 min-w-0">
                {timeOptions(values[field]).map((time) => (
                  <SelectItem key={time} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
        <Button type="submit" disabled={changeQuietHours.isPending || isUnchanged}>
          {saved ? 'Save hours' : 'Turn on'}
        </Button>
        {saved && (
          <Button type="button" variant="ghost" disabled={changeQuietHours.isPending} onClick={handleTurnOff}>
            Turn off
          </Button>
        )}
      </div>
      {endsNextDay(values) && (
        <p className="text-body-sm text-muted-foreground">Overnight: {values.end} is the next day.</p>
      )}
      {shownError && (
        <p id={`${id}-error`} role="alert" className="text-body-sm text-destructive">
          {shownError}
        </p>
      )}
    </form>
  )
}
