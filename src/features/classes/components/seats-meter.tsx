import { cn } from '@/shared/lib/utils'

import { seatsLabel, seatsTone, type SeatsTone } from '../model/classes'

const FILL: Record<SeatsTone, string> = { open: 'bg-primary', filling: 'bg-secondary', full: 'bg-destructive' }
const WORDS: Record<SeatsTone, string> = { open: 'seats left', filling: 'filling up', full: 'full' }

interface SeatsMeterProps {
  taken: number
  capacity: number
  waiting?: number // clients in line, said when there are
}

// How many seats a class has taken: the count, a bar and, for the ones that don't see color, the words
export function SeatsMeter({ taken, capacity, waiting = 0 }: SeatsMeterProps) {
  const tone = seatsTone(taken, capacity)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-xs">
        <span className="font-medium whitespace-nowrap tabular-nums">{seatsLabel(taken, capacity)}</span>
        <span className="text-muted-foreground">
          {WORDS[tone]}
          {waiting > 0 && ` · ${waiting} in line`}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className={cn('h-full rounded-full', FILL[tone])} style={{ width: `${Math.min(taken / capacity, 1) * 100}%` }} />
      </div>
    </div>
  )
}
