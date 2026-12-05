import { queryOptions } from '@tanstack/react-query'

import { bookingApi } from './booking-api'

// The mutations invalidate by these keys: change both together
export const bookingKeys = {
  all: ['bookings'] as const,
  clientOrders: (clientId: string) => [...bookingKeys.all, 'client-orders', clientId] as const,
  clientAppointments: (clientId: string) => [...bookingKeys.all, 'client-appointments', clientId] as const,
  agendas: () => [...bookingKeys.all, 'agenda'] as const,
  agenda: (from: string, to: string) => [...bookingKeys.agendas(), from, to] as const,
  hours: (from: string, to: string) => [...bookingKeys.all, 'hours', from, to] as const,
  services: () => [...bookingKeys.all, 'services'] as const,
  availabilities: () => [...bookingKeys.all, 'availability'] as const,
  availability: (day: string, serviceId: string, movingId?: string) =>
    [...bookingKeys.availabilities(), day, serviceId, movingId] as const,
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
  // The calendar's appointments
  agenda: (from: string, to: string) =>
    queryOptions({ queryKey: bookingKeys.agenda(from, to), queryFn: () => bookingApi.listAppointments(from, to) }),
  // When the business is open: what the calendar shades
  hours: (from: string, to: string) =>
    queryOptions({ queryKey: bookingKeys.hours(from, to), queryFn: () => bookingApi.getOpeningHours(from, to) }),
  services: () => queryOptions({ queryKey: bookingKeys.services(), queryFn: bookingApi.listServices }),
  // The free times of a day, never kept: a time someone just took must not be offered
  availability: (day: string, serviceId: string, movingId?: string) =>
    queryOptions({
      queryKey: bookingKeys.availability(day, serviceId, movingId),
      queryFn: () => bookingApi.getAvailability({ day, serviceId, movingId }),
      gcTime: 0,
    }),
}
