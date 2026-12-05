import { http } from '@/shared/api'

import type { Appointment, Order } from '../model/booking'

export const bookingApi = {
  // A client's placed orders, latest due first (drafts are still the client's). 403 BusinessModuleOffError while the
  // business has no orders module
  listClientOrders: (clientId: string) => http<Order[]>('/bookings/orders', { params: { client_id: clientId } }),

  // Every appointment of a client, newest first, cancelled ones too. 403 BusinessModuleOffError while the business has
  // no appointments module
  listClientAppointments: (clientId: string) =>
    http<Appointment[]>('/bookings/appointments', { params: { client_id: clientId } }),
}
