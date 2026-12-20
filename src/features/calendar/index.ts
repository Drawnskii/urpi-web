import { lazy } from 'react'

export { CalendarLegend } from './components/calendar-legend'
export { CalendarToolbar } from './components/calendar-toolbar'
export {
  appointmentEvent,
  cellTimes,
  classCells,
  classEvent,
  closedEvents,
  closureEvents,
  openingTime,
  type CalendarItem,
  type CalendarSpan,
  type ClassCell,
} from './model/calendar-events'
export { filterShown, showOptions } from './model/calendar-filter'
export {
  CALENDAR_TABS,
  parseCalendarSearch,
  resolveCalendar,
  type CalendarSearch,
  type CalendarTab,
} from './model/calendar-search'

// FullCalendar is heavy and only this page uses it: its own chunk, fetched when the page opens
export const BusinessCalendar = lazy(() => import('./components/business-calendar'))
