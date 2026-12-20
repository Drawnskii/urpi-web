import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { ORDERS_PAGE_SIZE, filtersOf, type OrdersSearch } from '../model/order-filters'
import { bookingApi } from './booking-api'

// The mutations invalidate by these keys: change both together
export const bookingKeys = {
  all: ['bookings'] as const,
  settings: () => [...bookingKeys.all, 'settings'] as const,
  clientOrdersOf: () => [...bookingKeys.all, 'client-orders'] as const,
  clientOrders: (clientId: string) => [...bookingKeys.clientOrdersOf(), clientId] as const,
  orders: () => [...bookingKeys.all, 'orders'] as const,
  orderList: (search: OrdersSearch) => [...bookingKeys.orders(), search] as const,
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
  settings: () => queryOptions({ queryKey: bookingKeys.settings(), queryFn: bookingApi.getSettings }),
  clientOrders: (clientId: string) =>
    queryOptions({
      queryKey: bookingKeys.clientOrders(clientId),
      queryFn: () => bookingApi.listClientOrders(clientId),
    }),
  // The order open beside the list, as it is now (a filter may no longer hold it). Its key is under orders(), so a
  // change to any order reads it again
  order: (orderId: string) =>
    queryOptions({
      queryKey: [...bookingKeys.orders(), 'one', orderId] as const,
      queryFn: () => bookingApi.getOrder(orderId),
    }),
  // A page of the orders list, and one more to know whether there is a next page: the backend gives no total
  orderList: (search: OrdersSearch) =>
    queryOptions({
      queryKey: bookingKeys.orderList(search),
      queryFn: () =>
        bookingApi.listOrders({
          filters: filtersOf(search),
          sort: search.sort,
          descending: search.desc,
          limit: ORDERS_PAGE_SIZE + 1,
          offset: (search.page - 1) * ORDERS_PAGE_SIZE,
        }),
      placeholderData: keepPreviousData, // the old page stays while the next one comes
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
