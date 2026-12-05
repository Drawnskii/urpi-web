import { useQuery } from '@tanstack/react-query'
import { useId } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'

import { bookingQueries } from '../api/booking-queries'
import { timeLabel } from '../model/booking'

interface FreeTimesProps {
  day: string
  serviceId: string | undefined
  movingId?: string // an appointment about to move: its own time counts as free
  time: string | undefined
  minDay: string // today, in the business's zone
  onDayChange: (day: string) => void
  onTimeChange: (time: string) => void
}

// A day and the times still free on it for a service: the ones a booking would accept, read now. Used to book an
// appointment and to move one
export function FreeTimes({ day, serviceId, movingId, time, minDay, onDayChange, onTimeChange }: FreeTimesProps) {
  const id = useId()
  const {
    data: free,
    isPending,
    isError,
  } = useQuery({ ...bookingQueries.availability(day, serviceId ?? '', movingId), enabled: Boolean(day && serviceId) })

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-day`}>Day</Label>
        <Input
          id={`${id}-day`}
          type="date"
          value={day}
          min={minDay}
          onChange={(event) => onDayChange(event.target.value)}
        />
      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-label">Free times</legend>
        {!day || !serviceId ? (
          <p className="text-body-sm text-muted-foreground">Choose a service and a day.</p>
        ) : isError ? (
          <p role="alert" className="text-body-sm text-destructive">
            The free times could not be loaded.
          </p>
        ) : isPending ? (
          <p className="text-body-sm text-muted-foreground">Loading…</p>
        ) : free.is_closed ? (
          <p className="text-body-sm text-muted-foreground">The business is closed that day.</p>
        ) : free.times.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nothing is free that day.</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {free.times.map((start) => (
              <Button
                key={start}
                type="button"
                size="sm"
                variant={start === time ? 'default' : 'outline'}
                aria-pressed={start === time}
                onClick={() => onTimeChange(start)}
              >
                {timeLabel(start)}
              </Button>
            ))}
          </div>
        )}
      </fieldset>
    </>
  )
}
