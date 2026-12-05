import { queryOptions } from '@tanstack/react-query'

import { bookingApi } from './booking-api'

export const bookingKeys = {
  all: ['bookings'] as const,
  clientOrders: (clientId: string) => [...bookingKeys.all, 'client-orders', clientId] as const,
  clientAppointments: (clientId: string) => [...bookingKeys.all, 'client-appointments', clientId] as const,
}

export const bookingQueries = {
  clientOrders: (clientId: string) =>
    queryOptions({
      queryKey: bookingKeys.clientOrders(clientId),
      queryFn: () => bookingApi.listClientOrders(clientId),
    }),
  clientAppointments: (clientId: string) =>
    queryOptions({
      queryKey: bookingKeys.clientAppointments(clientId),
      queryFn: () => bookingApi.listClientAppointments(clientId),
    }),
}
