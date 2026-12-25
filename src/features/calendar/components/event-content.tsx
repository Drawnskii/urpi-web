import type { EventDisplayInfo } from '@fullcalendar/react'

import { seatsLabel, seatsTone, type SeatsTone } from '@/features/classes'
import { Badge } from '@/shared/components/ui/badge'
import { t, tn } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import type { CalendarItem } from '../model/calendar-events'

const SEATS_BADGE: Record<SeatsTone, 'outline' | 'secondary' | 'destructive'> = {
  open: 'outline',
  filling: 'secondary',
  full: 'destructive',
}

// An event's small print, and its name over it
const TEXT = 'font-mono text-caption leading-tight'
const NAME = 'truncate font-heading text-body-sm leading-tight font-semibold'

// An event this short has one line
const SHORT_MS = 30 * 60 * 1000

// A shaded stretch of the calendar: a holiday's name, nothing for closed hours
export function renderClosure(info: EventDisplayInfo) {
  // Cut short of the day's number, which a month cell has in the same corner
  return (
    <span className="block truncate pr-7 pl-1 font-mono text-caption" title={info.event.title}>
      {info.event.title}
    </span>
  )
}

// What an event says. An appointment: the time, who and what. A class: the time, what, who teaches and where, and its
// seats. The agenda says the status too (a color or a strike alone says nothing to everyone)
export function renderEvent(info: EventDisplayInfo) {
  const item = info.event.extendedProps.item as CalendarItem
  const status = info.view.type.startsWith('list') ? (info.event.extendedProps.status as string) : ''
  const { start, end } = info.event
  // A month cell is narrow and as tall as it needs; the day and the week draw an event as tall as it lasts
  const month = info.view.type.startsWith('dayGrid')
  const short =
    month || (info.view.type.startsWith('timeGrid') && start && end && end.getTime() - start.getTime() <= SHORT_MS)
  const time = <span className="shrink-0">{info.timeText}</span>

  if (item.kind === 'appointment') {
    return (
      <div className={cn(TEXT, 'flex min-w-0 px-1.5 py-0.5', short ? 'items-baseline gap-1' : 'flex-col *:shrink-0')}>
        {time}
        <span className={NAME}>{info.event.title}</span>
        {!short && <span className="truncate opacity-80">{item.appointment.name}</span>}
        {status && <span className="truncate opacity-80">{status}</span>}
      </div>
    )
  }

  const { slot, taken, pending } = item.cell
  const where = [slot.teacher, slot.room].filter(Boolean).join(' · ')
  return (
    <div
      className={cn(
        'class-card flex h-full w-full min-w-0 gap-1.5 overflow-hidden',
        'rounded-md border bg-card text-left text-card-foreground',
      )}
    >
      <span aria-hidden="true" className="w-1 shrink-0 self-stretch" style={{ background: item.stripe }} />
      {/* In a month the seats go under the name when both don't fit */}
      <div
        className={cn(
          TEXT,
          'flex min-w-0 flex-1 py-0.5 pr-1',
          month ? 'flex-wrap items-center gap-x-1' : short ? 'items-baseline gap-1' : 'flex-col gap-0.5 *:shrink-0',
        )}
      >
        {time}
        <span className={NAME}>
          {item.name}
          {slot.level && <span className="font-normal"> · {slot.level}</span>}
        </span>
        {!short && where && <span className="truncate text-muted-foreground">{where}</span>}
        <span className="flex shrink-0 flex-wrap items-center gap-1">
          <Badge variant={SEATS_BADGE[seatsTone(taken, slot.capacity)]} className={cn('tabular-nums', month && 'px-1')}>
            {seatsLabel(taken, slot.capacity)}
            <span className="sr-only">{' '}{t('seats taken')}</span>
          </Badge>
          {!month && pending > 0 && <span className="text-muted-foreground">{tn(pending, '{count} pending##one', '{count} pending')}</span>}
          {!month && slot.waiting > 0 && <span className="text-muted-foreground">{t('{waiting} in line', { waiting: slot.waiting })}</span>}
          {status && <span className="font-medium">{status}</span>}
        </span>
      </div>
    </div>
  )
}
