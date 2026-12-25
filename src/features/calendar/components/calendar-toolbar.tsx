import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { t } from '@/shared/i18n'
import { rangeLabel, stepDay, type CalendarView } from '@/shared/lib'

import { CALENDAR_VIEWS, type CalendarSearch } from '../model/calendar-search'

interface CalendarToolbarProps {
  view: CalendarView
  date: string
  today: string
  show: string | undefined
  showOptions: Record<string, string> // empty: nothing to narrow
  onChange: (next: CalendarSearch) => void
}

// What the calendar shows: back, forward and today, the days it is on, what of it and the view
export function CalendarToolbar({ view, date, today, show, showOptions, onChange }: CalendarToolbarProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" aria-label={t('Previous')} onClick={() => onChange({ date: stepDay(view, date, -1) })}>
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button variant="outline" size="icon" aria-label={t('Next')} onClick={() => onChange({ date: stepDay(view, date, 1) })}>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
        <Button variant="outline" onClick={() => onChange({ date: today })}>
          {t('Today')}
        </Button>
        <h2 className="text-h3" aria-live="polite">
          {rangeLabel(view, date)}
        </h2>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {Object.keys(showOptions).length > 0 && (
          <LabelledSelect
            id="calendar-show"
            label={t('Show')}
            value={show && show in showOptions ? show : 'all'}
            options={showOptions}
            onChange={(next) => onChange({ show: next === 'all' ? undefined : next })}
          />
        )}
        <Tabs value={view} onValueChange={(next) => onChange({ view: next as CalendarView })}>
          <TabsList aria-label={t('How to see the calendar')}>
            {CALENDAR_VIEWS.map((option) => (
              <TabsTrigger key={option.value} value={option.value}>
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
    </div>
  )
}
