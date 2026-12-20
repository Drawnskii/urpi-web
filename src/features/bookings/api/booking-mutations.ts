import { useMutation, useQueryClient } from '@tanstack/react-query'

import { isApiError } from '@/shared/api'

import type { OrderCharges, OrderStatus, RescheduleAppointmentInput } from '../model/booking'
import { bookingApi } from './booking-api'
import { bookingKeys } from './booking-queries'

// Every change reads the calendar again: the time it frees or takes, the color it turns, and a day another member or
// the assistant touched meanwhile. A client's own list and the free times are theirs to refetch too
function useRefreshBookings() {
  const queryClient = useQueryClient()
  return {
    refresh: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
    // Someone took the time between the offer and the click: the times offered are read again
    onConflict: (error: Error) => {
      if (isApiError(error) && error.isConflict) void queryClient.invalidateQueries({ queryKey: bookingKeys.availabilities() })
    },
  }
}

export function useChangeBookingSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: bookingApi.changeSettings,
    onSuccess: (settings) => queryClient.setQueryData(bookingKeys.settings(), settings),
  })
}

export function useBookAppointment() {
  const { refresh, onConflict } = useRefreshBookings()
  return useMutation({ mutationFn: bookingApi.book, onSuccess: refresh, onError: onConflict })
}

export function useRescheduleAppointment() {
  const { refresh, onConflict } = useRefreshBookings()
  return useMutation({
    mutationFn: ({ appointmentId, ...input }: RescheduleAppointmentInput & { appointmentId: string }) =>
      bookingApi.reschedule(appointmentId, input),
    onSuccess: refresh,
    onError: onConflict,
  })
}

export function useCancelAppointment() {
  const { refresh } = useRefreshBookings()
  return useMutation({
    mutationFn: ({ appointmentId, reason }: { appointmentId: string; reason: string }) =>
      bookingApi.cancel(appointmentId, reason),
    onSuccess: refresh,
  })
}

export function useCloseAppointment() {
  const { refresh } = useRefreshBookings()
  return useMutation({
    mutationFn: ({ appointmentId, outcome }: { appointmentId: string; outcome: 'COMPLETED' | 'NO_SHOW' }) =>
      bookingApi.close(appointmentId, outcome),
    onSuccess: refresh,
  })
}

export function useChangeOrderCharges() {
  const { refresh } = useRefreshBookings()
  return useMutation({
    mutationFn: ({ orderId, charges }: { orderId: string; charges: OrderCharges }) =>
      bookingApi.changeCharges(orderId, charges),
    onSuccess: refresh,
    // Accepted meanwhile: the drawer shows where it is now
    onError: refresh,
  })
}

export function useMoveOrder() {
  const { refresh } = useRefreshBookings()
  return useMutation({
    mutationFn: ({ orderId, status, reason }: { orderId: string; status: OrderStatus; reason?: string }) =>
      bookingApi.moveOrder(orderId, status, reason),
    onSuccess: refresh,
    // Another member (or the client) moved it first: the list shows where it is now
    onError: refresh,
  })
}
