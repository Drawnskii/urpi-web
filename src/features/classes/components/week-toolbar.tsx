import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { rangeLabel, stepDay } from '@/features/bookings'
import { Button } from '@/shared/components/ui/button'

interface WeekToolbarProps {
  week: string // a day of the week shown
  today: string // in the business's zone
  onChange: (week: string) => void
}

// Previous week, next week and back to this one, with the days the week covers
export function WeekToolbar({ week, today, onChange }: WeekToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="icon" aria-label="Previous week" onClick={() => onChange(stepDay('week', week, -1))}>
        <ChevronLeftIcon aria-hidden="true" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Next week" onClick={() => onChange(stepDay('week', week, 1))}>
        <ChevronRightIcon aria-hidden="true" />
      </Button>
      <Button variant="outline" onClick={() => onChange(today)}>
        This week
      </Button>
      <h2 className="text-h4" aria-live="polite">
        {rangeLabel('week', week)}
      </h2>
    </div>
  )
}
