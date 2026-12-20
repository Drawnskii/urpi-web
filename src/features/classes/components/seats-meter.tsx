import { cn } from '@/shared/lib/utils'

import { seatsBreakdown, seatsLabel, seatsTone, type SeatsTone } from '../model/classes'

const FILL: Record<SeatsTone, string> = { open: 'bg-primary', filling: 'bg-secondary', full: 'bg-destructive' }

interface SeatsMeterProps {
  taken: number
  pending: number // of the taken, not confirmed yet
  capacity: number
}

// How many seats a class has taken on a day: the count, a bar and, in words, who is confirmed and what is free
export function SeatsMeter({ taken, pending, capacity }: SeatsMeterProps) {
  const tone = seatsTone(taken, capacity)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono text-caption">
        <span className="font-medium whitespace-nowrap tabular-nums">{seatsLabel(taken, capacity)}</span>
        <span className="text-muted-foreground">{seatsBreakdown(taken, pending, capacity)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className={cn('h-full rounded-full', FILL[tone])} style={{ width: `${Math.min(taken / capacity, 1) * 100}%` }} />
      </div>
    </div>
  )
}
