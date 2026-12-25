import FullCalendar, { useCalendarController, type EventChangeInfo } from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import listPlugin from '@fullcalendar/react/list'
import esLocale from '@fullcalendar/react/locales/es'
import '@fullcalendar/react/skeleton.css'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import '@fullcalendar/react/themes/classic/theme.css'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import { useEffect, type ComponentProps } from 'react'

import { currentLocale, t } from '@/shared/i18n'
import type { CalendarView } from '@/shared/lib'

import { isOneDay, spanOf, type CalendarItem, type CalendarSpan } from '../model/calendar-events'
import { renderClosure, renderEvent } from './event-content'
import './business-calendar.css'

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin, classicThemePlugin, interactionPlugin]

// Held here: a new list on each render makes FullCalendar work its dates out again, without end
const LOCALES = [esLocale]

// FullCalendar's name for each view: the agenda is the week as a list
const VIEWS: Record<CalendarView, string> = {
  day: 'timeGridDay',
  week: 'timeGridWeek',
  month: 'dayGridMonth',
  list: 'listWeek',
}

// 24-hour clock everywhere, like the rest of the app
const CLOCK = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const

interface BusinessCalendarProps {
  view: CalendarView
  date: string // a day of what is shown, YYYY-MM-DD
  timezone: string // the business's: the days and the times are in it
  today: string // in that zone: nothing before it is picked or dropped on
  events: ComponentProps<typeof FullCalendar>['events']
  scrollTime: string // where the day views open: they draw the whole day
  snapMinutes: number // what a drag moves by
  interactive: boolean // time can be picked and events dragged: not on a phone, where a finger scrolls
  onOpen: (item: CalendarItem) => void
  onPick: (span: CalendarSpan) => void
  // Something was dragged or stretched to another time: revert puts it back
  onMove: (item: CalendarItem, to: CalendarSpan, revert: () => void) => void
}

// FullCalendar with the app's tokens, set to the business's time zone. It and event-content are the only files that know
// the library: the page owns the toolbar, the view and the day (in the address), and this follows them
export default function BusinessCalendar({
  view,
  date,
  timezone,
  today,
  events,
  scrollTime,
  snapMinutes,
  interactive,
  onOpen,
  onPick,
  onMove,
}: BusinessCalendarProps) {
  const controller = useCalendarController()

  useEffect(() => {
    controller.changeView(VIEWS[view])
    controller.gotoDate(date)
  }, [controller, view, date])

  function handleMove({ event, revert }: EventChangeInfo) {
    onMove(event.extendedProps.item as CalendarItem, spanOf(event), revert)
  }

  return (
    <FullCalendar
      controller={controller}
      plugins={PLUGINS}
      initialView={VIEWS[view]}
      initialDate={date}
      timeZone={timezone}
      headerToolbar={false}
      events={events}
      eventClass="calendar-event"
      eventClick={(info) => {
        const item = info.event.extendedProps.item as CalendarItem | undefined
        if (item) onOpen(item)
      }}
      eventContent={renderEvent}
      backgroundEventContent={renderClosure}
      editable={interactive}
      selectable={interactive}
      snapDuration={{ minutes: snapMinutes }}
      selectAllow={(span) => span.startStr.slice(0, 10) >= today && isOneDay(span)}
      eventAllow={(span) => span.startStr.slice(0, 10) >= today}
      select={(info) => {
        onPick(spanOf(info))
        info.view.calendar.unselect()
      }}
      eventDrop={handleMove}
      eventResize={handleMove}
      locales={LOCALES}
      locale={currentLocale()}
      eventTimeFormat={CLOCK}
      slotHeaderFormat={CLOCK}
      // The app's type roles: hours are small print, a day's name is a title
      slotHeaderInnerClass="font-mono"
      dayHeaderInnerClass="font-heading"
      firstDay={1}
      allDaySlot={false}
      expandRows
      // Half an hour tall enough for an hour's class to show its seats: the day scrolls
      slotMinHeight={40}
      nowIndicator
      // Classes side by side get narrow: past three, and past a full month cell, the rest are behind "+N more"
      slotEventOverlap={false}
      eventMaxStack={3}
      dayMaxEvents
      scrollTime={scrollTime}
      height="100%"
      noEventsContent={t('Nothing this week')}
    />
  )
}
