import { lazy } from 'react'

export { bookingQueries } from './api/booking-queries'
export { AppointmentDrawer } from './components/appointment-drawer'
export { AppointmentsToolbar } from './components/appointments-toolbar'
export { AttendanceSummary } from './components/attendance-summary'
export { BookAppointmentDialog } from './components/book-appointment-dialog'
export { ClientAppointments } from './components/client-appointments'
export { ClientOrders } from './components/client-orders'
export {
  parseAppointmentsSearch,
  resolveCalendar,
  todayIn,
  type AppointmentsSearch,
} from './model/appointment-calendar'

// FullCalendar is heavy and only this page uses it: its own chunk, fetched when the page opens
export const AppointmentsCalendar = lazy(() => import('./components/appointments-calendar'))
