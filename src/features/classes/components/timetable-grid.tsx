import { rangeLabel } from '@/features/bookings'
import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/lib/utils'

import { dayTimeLabel, seatsLabel, type Timetable } from '../model/classes'
import { cellsByDay, classTypeColor, classTypeName, type GridCell } from '../model/timetable-week'
import { SeatsMeter } from './seats-meter'

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', timeZone: 'UTC' })

interface TimetableGridProps {
  timetable: Timetable
  days: string[] // the seven of the week, Monday first
  today: string // in the business's zone
  onOpen: (cell: GridCell) => void
}

// The week as a grid: a column a day, a card a class with its seats taken that day. A phone shows the days one under
// the other. A day the business is closed has no classes
export function TimetableGrid({ timetable, days, today, onOpen }: TimetableGridProps) {
  const cells = cellsByDay(timetable, days)
  return (
    <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
      {days.map((day) => {
        const classes = cells.get(day) ?? []
        const date = new Date(`${day}T00:00:00Z`)
        return (
          <section key={day} aria-label={rangeLabel('day', day)} className="flex min-w-0 flex-col gap-2">
            <h3
              className={cn(
                'rounded-md px-2 py-1 text-body-sm font-medium',
                day === today ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {dayFormat.format(date)}
            </h3>
            {classes.length === 0 && <p className="px-2 text-body-sm text-muted-foreground">No classes</p>}
            {classes.map((cell) => (
              <ClassCard key={cell.slot.id} cell={cell} timetable={timetable} onOpen={() => onOpen(cell)} />
            ))}
          </section>
        )
      })}
    </div>
  )
}

interface ClassCardProps {
  cell: GridCell
  timetable: Timetable
  onOpen: () => void
}

function ClassCard({ cell: { slot, taken, change }, timetable, onOpen }: ClassCardProps) {
  const name = classTypeName(timetable, slot.class_type_id)
  const isCancelled = change?.kind === 'CANCELLED'
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${name}, ${dayTimeLabel(slot, change)}, ${isCancelled ? 'cancelled' : `${seatsLabel(taken, slot.capacity)} seats taken`}`}
      className="flex flex-col gap-1.5 rounded-lg border border-l-4 bg-card p-2 text-left text-card-foreground outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      style={{ borderLeftColor: classTypeColor(timetable, slot.class_type_id) }}
    >
      <span className="flex flex-wrap items-center gap-1">
        <span className={cn('font-mono text-xs text-muted-foreground', isCancelled && 'line-through')}>
          {dayTimeLabel(slot, change)}
        </span>
        {change && <Badge variant={isCancelled ? 'destructive' : 'secondary'}>{isCancelled ? 'Cancelled' : 'Moved'}</Badge>}
        {slot.on_date && <Badge variant="outline">One-off</Badge>}
      </span>
      <span className={cn('text-sm leading-tight font-medium', isCancelled && 'line-through')}>
        {name}
        {slot.level && <span className="font-normal text-muted-foreground"> · {slot.level}</span>}
      </span>
      {(slot.teacher || slot.room) && (
        <span className="truncate text-xs text-muted-foreground">{[slot.teacher, slot.room].filter(Boolean).join(' · ')}</span>
      )}
      {!isCancelled && <SeatsMeter taken={taken} capacity={slot.capacity} waiting={slot.waiting} />}
    </button>
  )
}
