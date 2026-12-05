import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'

import { CALENDAR_VIEWS, rangeLabel, stepDay, type CalendarView } from '../model/appointment-calendar'

interface AppointmentsToolbarProps {
  view: CalendarView
  date: string
  today: string
  onChange: (next: { view?: CalendarView; date?: string }) => void
}

// What the calendar shows: back, forward and today, the days it is on and the view
export function AppointmentsToolbar({ view, date, today, onChange }: AppointmentsToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Previous" onClick={() => onChange({ date: stepDay(view, date, -1) })}>
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next" onClick={() => onChange({ date: stepDay(view, date, 1) })}>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
        <Button variant="outline" onClick={() => onChange({ date: today })}>
          Today
        </Button>
        <h2 className="text-h3" aria-live="polite">
          {rangeLabel(view, date)}
        </h2>
      </div>
      <Tabs value={view} onValueChange={(next) => onChange({ view: next as CalendarView })}>
        <TabsList aria-label="How to see the appointments">
          {CALENDAR_VIEWS.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
