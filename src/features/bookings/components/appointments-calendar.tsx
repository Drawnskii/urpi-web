import FullCalendar, { useCalendarController, type EventDisplayInfo } from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import listPlugin from '@fullcalendar/react/list'
import '@fullcalendar/react/skeleton.css'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import '@fullcalendar/react/themes/classic/theme.css'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import { useEffect, useMemo } from 'react'

import {
  appointmentEvent,
  closedEvents,
  FULLCALENDAR_VIEWS,
  slotWindow,
  type CalendarView,
} from '../model/appointment-calendar'
import type { AgendaAppointment, OpeningHours } from '../model/booking'
import './appointments-calendar.css'

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin, classicThemePlugin]

// 24-hour clock everywhere, like the rest of the app
const CLOCK = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const

// What an event says: the time, who, what, and in the agenda the status too (a color alone says nothing to everyone)
function renderEvent(info: EventDisplayInfo) {
  return (
    <div className="flex min-w-0 flex-col px-1.5 py-0.5 leading-tight">
      <span className="truncate font-mono text-[11px]">{info.timeText}</span>
      <span className="truncate text-sm font-medium">{info.event.title}</span>
      <span className="truncate text-xs opacity-80">{info.event.extendedProps.service}</span>
      {info.view.type.startsWith('list') && (
        <span className="truncate text-xs opacity-80">{info.event.extendedProps.status}</span>
      )}
    </div>
  )
}

interface AppointmentsCalendarProps {
  view: CalendarView
  date: string // a day of what is shown, YYYY-MM-DD
  timezone: string // the business's: the days and the times are in it
  appointments: AgendaAppointment[]
  hours: OpeningHours | undefined
  onOpen: (appointmentId: string) => void
}

// FullCalendar with the app's tokens, set to the business's time zone. It is the only file that knows the library:
// the page owns the toolbar, the view and the day (in the address), and this follows them
export default function AppointmentsCalendar({
  view,
  date,
  timezone,
  appointments,
  hours,
  onOpen,
}: AppointmentsCalendarProps) {
  const controller = useCalendarController()
  const events = useMemo(
    () => [...appointments.map(appointmentEvent), ...(hours ? closedEvents(hours) : [])],
    [appointments, hours],
  )
  const slots = useMemo(() => slotWindow(hours, appointments), [hours, appointments])

  useEffect(() => {
    controller.changeView(FULLCALENDAR_VIEWS[view])
    controller.gotoDate(date)
  }, [controller, view, date])

  return (
    <FullCalendar
      controller={controller}
      plugins={PLUGINS}
      initialView={FULLCALENDAR_VIEWS[view]}
      initialDate={date}
      timeZone={timezone}
      headerToolbar={false}
      events={events}
      eventClick={(info) => {
        const appointmentId = info.event.extendedProps.appointmentId
        if (typeof appointmentId === 'string') onOpen(appointmentId)
      }}
      eventContent={renderEvent}
      locale={navigator.language}
      eventTimeFormat={CLOCK}
      slotHeaderFormat={CLOCK}
      firstDay={1}
      allDaySlot={false}
      expandRows
      nowIndicator
      slotMinTime={slots.min}
      slotMaxTime={slots.max}
      scrollTime={slots.scroll}
      height="100%"
      noEventsContent="No appointments"
    />
  )
}
