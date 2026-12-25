import { t } from '@/shared/i18n'
import { isRealDay, todayIn, visibleRange, type CalendarView } from '@/shared/lib'

// What the Calendar page keeps in its address: its tab, the view, the day it is on and what of it is shown

export type CalendarTab = 'calendar' | 'plans' | 'enrollments'

// The tabs besides the calendar are the classes': a business without them sees no tabs
export const CALENDAR_TABS: { value: CalendarTab; label: string }[] = [
  { value: 'calendar', label: t('Calendar') },
  { value: 'plans', label: t('Plans') },
  { value: 'enrollments', label: t('Enrollments') },
]

export const CALENDAR_VIEWS: { value: CalendarView; label: string }[] = [
  { value: 'day', label: t('Day') },
  { value: 'week', label: t('Week') },
  { value: 'month', label: t('Month') },
  { value: 'list', label: t('Agenda') },
]

export interface CalendarSearch {
  tab?: CalendarTab // none: the calendar
  view?: CalendarView // none: the week, and the agenda on a phone
  date?: string // YYYY-MM-DD, any day of what is shown; none: today
  show?: string // one kind, teacher or room (calendar-filter); none: everything
}

// The route's validateSearch: a malformed value becomes the default, not an error
export function parseCalendarSearch(search: Record<string, unknown>): CalendarSearch {
  const tab = CALENDAR_TABS.find((candidate) => candidate.value === search.tab)?.value
  const view = CALENDAR_VIEWS.find((candidate) => candidate.value === search.view)?.value
  const date = typeof search.date === 'string' && isRealDay(search.date) ? search.date : undefined
  const show = typeof search.show === 'string' && search.show ? search.show : undefined
  return { tab, view, date, show }
}

// What the page shows for an address: the tab, the view (the week, and the agenda on a phone), the day (today, in the
// browser's zone until the business's is known) and the days those take in. The route's loader and the page both ask it
export function resolveCalendar(search: CalendarSearch, isMobile: boolean) {
  const view = search.view ?? (isMobile ? 'list' : 'week')
  const date = search.date ?? todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)
  return { tab: search.tab ?? 'calendar', view, date, ...visibleRange(view, date) }
}
