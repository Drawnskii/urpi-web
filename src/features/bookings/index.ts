import { lazy } from 'react'

export { bookingKeys, bookingQueries } from './api/booking-queries'
export { orderLiveEvents } from './api/order-events'
export { AppointmentDrawer } from './components/appointment-drawer'
export { AppointmentsToolbar } from './components/appointments-toolbar'
export { AttendanceSummary } from './components/attendance-summary'
export { BookAppointmentDialog } from './components/book-appointment-dialog'
export { BookingSettingsList } from './components/booking-settings-list'
export { ClientAppointments } from './components/client-appointments'
export { ClientOrders } from './components/client-orders'
export { ExportOrdersButton } from './components/export-orders-button'
export { OrderCards } from './components/order-cards'
export { OrderDrawer } from './components/order-drawer'
export { OrdersFilters } from './components/orders-filters'
export { OrdersTable } from './components/orders-table'
export type { ListedOrder } from './model/booking'
export {
  ORDERS_PAGE_SIZE,
  filtersOf,
  parseOrdersSearch,
  type OrderFilters,
  type OrdersSearch,
} from './model/order-filters'
export {
  addDays,
  isRealDay,
  parseAppointmentsSearch,
  rangeLabel,
  resolveCalendar,
  stepDay,
  todayIn,
  visibleRange,
  type AppointmentsSearch,
} from './model/appointment-calendar'

// FullCalendar is heavy and only this page uses it: its own chunk, fetched when the page opens
export const AppointmentsCalendar = lazy(() => import('./components/appointments-calendar'))
