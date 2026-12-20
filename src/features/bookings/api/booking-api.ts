import { http } from '@/shared/api'

import type {
  AgendaAppointment,
  Appointment,
  Availability,
  BookableService,
  BookAppointmentInput,
  ListedOrder,
  OpeningHours,
  Order,
  OrderCharges,
  OrderSort,
  OrderStatus,
  RescheduleAppointmentInput,
} from '../model/booking'
import type { BookingSettings } from '../model/booking-settings'
import { orderFilterParams, type OrderFilters } from '../model/order-filters'

export const bookingApi = {
  // How the business takes bookings (the defaults while it never changed them). 403 BusinessModuleOffError while it has
  // neither the appointments nor the orders module
  getSettings: () => http<BookingSettings>('/bookings/settings'),

  // Whole, like the answer. 403 MissingPermissionError (needs MANAGE_BUSINESS), BusinessModuleOffError
  changeSettings: (settings: BookingSettings) =>
    http<BookingSettings>('/bookings/settings', { method: 'PUT', body: settings }),

  // A client's placed orders, latest due first (drafts are still the client's), a hundred at most. 403
  // BusinessModuleOffError while the business has no orders module
  listClientOrders: (clientId: string) =>
    http<ListedOrder[]>('/bookings/orders', {
      params: { client_id: clientId, sort: 'DUE', descending: true, limit: 100 },
    }),

  // A page of the placed orders the filters take in, with who each is from; no sort: soonest due first. 422
  // InvalidOrderError (a range the wrong way round); 403 BusinessModuleOffError
  listOrders: (params: {
    filters: OrderFilters
    sort?: OrderSort
    descending?: boolean
    limit: number
    offset: number
  }) =>
    http<ListedOrder[]>('/bookings/orders', {
      params: {
        ...orderFilterParams(params.filters),
        sort: params.sort,
        descending: params.descending,
        limit: params.limit,
        offset: params.offset,
      },
    }),

  // One placed order as it is now. 404 OrderNotFoundError
  getOrder: (orderId: string) => http<Order>(`/bookings/orders/${orderId}`),

  // The delivery fee and the discount, while it waits to be accepted; the total follows and the client isn't messaged.
  // 400 InvalidOrderTransitionError (accepted meanwhile); 422 InvalidOrderError (the message says why)
  changeCharges: (orderId: string, charges: OrderCharges) =>
    http<Order>(`/bookings/orders/${orderId}/charges`, { method: 'PUT', body: charges }),

  // Accept, reject or move it along (the backend says which moves a status allows). A reason is required to reject or
  // cancel; the client isn't messaged. 404 OrderNotFoundError; 400 InvalidOrderTransitionError (read it again: it
  // changed); 422 ReasonRequiredError
  moveOrder: (orderId: string, status: OrderStatus, reason?: string) =>
    http<Order>(`/bookings/orders/${orderId}/status`, { method: 'POST', body: { status, reason } }),

  // Every appointment of a client, newest first, cancelled ones too. 403 BusinessModuleOffError while the business has
  // no appointments module
  listClientAppointments: (clientId: string) =>
    http<AgendaAppointment[]>('/bookings/appointments', { params: { client_id: clientId } }),

  // Every appointment from one day to the other (both included, at most 62 days), cancelled ones too, by day and start,
  // with who each is with. 422 InvalidAppointmentError (a longer range); 403 BusinessModuleOffError
  listAppointments: (from: string, to: string) =>
    http<AgendaAppointment[]>('/bookings/appointments', { params: { from, to } }),

  // When the business is open each day of the range (same limits), in its time zone
  getOpeningHours: (from: string, to: string) => http<OpeningHours>('/bookings/schedule', { params: { from, to } }),

  // The services an appointment can be booked for: with a duration, and available
  listServices: () => http<BookableService[]>('/bookings/services'),

  // A day's free start times for a service; movingId: that appointment's own time counts as free.
  // 422 ServiceNotBookableError
  getAvailability: (params: { day: string; serviceId: string; movingId?: string }) =>
    http<Availability>('/bookings/availability', {
      params: { day: params.day, service_id: params.serviceId, ignoring_appointment_id: params.movingId },
    }),

  // 201. 404 BookingReferenceNotFoundError (the client); 409 SlotNotAvailableError (taken meanwhile),
  // ClientAlreadyBookedError; 422 ServiceNotBookableError
  book: (input: BookAppointmentInput) => http<Appointment>('/bookings/appointments', { method: 'POST', body: input }),

  // Same service and length. 404 AppointmentNotFoundError; 400 InvalidAppointmentTransitionError (it's closed);
  // 409 SlotNotAvailableError, ClientAlreadyBookedError
  reschedule: (appointmentId: string, input: RescheduleAppointmentInput) =>
    http<Appointment>(`/bookings/appointments/${appointmentId}/reschedule`, { method: 'POST', body: input }),

  // The reason is kept in its history; the client isn't messaged. 404 AppointmentNotFoundError;
  // 400 InvalidAppointmentTransitionError; 422 ReasonRequiredError
  cancel: (appointmentId: string, reason: string) =>
    http<Appointment>(`/bookings/appointments/${appointmentId}/cancel`, { method: 'POST', body: { reason } }),

  // Once its start passed. 404 AppointmentNotFoundError; 400 InvalidAppointmentTransitionError
  close: (appointmentId: string, outcome: 'COMPLETED' | 'NO_SHOW') =>
    http<Appointment>(`/bookings/appointments/${appointmentId}/close`, { method: 'POST', body: { outcome } }),
}
