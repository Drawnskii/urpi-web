import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { ClassTypeChange, EnrollInput, PlanInput, SlotInput } from '../model/classes'
import { classesApi } from './classes-api'
import { classesKeys } from './classes-queries'

// Every change reads everything again: a seat taken or freed shows in the grid, the roster and the lists, and what the
// assistant or another member did meanwhile comes with it
function useRefreshClasses() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: classesKeys.all })
}

export function useAddClassType() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.addClassType, onSuccess: refresh })
}

export function useChangeClassType() {
  const refresh = useRefreshClasses()
  return useMutation({
    mutationFn: ({ classTypeId, ...input }: ClassTypeChange & { classTypeId: string }) =>
      classesApi.changeClassType(classTypeId, input),
    onSuccess: refresh,
  })
}

export function useAddSlot() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.addSlot, onSuccess: refresh })
}

export function useChangeSlot() {
  const refresh = useRefreshClasses()
  return useMutation({
    mutationFn: ({ slotId, ...input }: SlotInput & { slotId: string; is_active: boolean }) =>
      classesApi.changeSlot(slotId, input),
    onSuccess: refresh,
  })
}

export function useAddPlan() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.addPlan, onSuccess: refresh })
}

export function useChangePlan() {
  const refresh = useRefreshClasses()
  return useMutation({
    mutationFn: ({ planId, ...input }: PlanInput & { planId: string; is_active: boolean }) =>
      classesApi.changePlan(planId, input),
    onSuccess: refresh,
  })
}

export function useEnrollClient() {
  const refresh = useRefreshClasses()
  // The seats were taken meanwhile: everything is read again, the grid too
  return useMutation({
    mutationFn: (input: EnrollInput) => classesApi.enroll(input),
    onSuccess: refresh,
    onError: refresh,
  })
}

export function useConfirmEnrollment() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.confirmEnrollment, onSuccess: refresh })
}

export function useRecordPayment() {
  const refresh = useRefreshClasses()
  return useMutation({
    mutationFn: ({ enrollmentId, amountPaid }: { enrollmentId: string; amountPaid: string }) =>
      classesApi.recordPayment(enrollmentId, amountPaid),
    onSuccess: refresh,
  })
}

export function useRefundEnrollment() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.refundEnrollment, onSuccess: refresh })
}

export function useCancelEnrollment() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.cancelEnrollment, onSuccess: refresh })
}

export function useBookClass() {
  const refresh = useRefreshClasses()
  return useMutation({
    mutationFn: ({ enrollmentId, slotId, day }: { enrollmentId: string; slotId: string; day: string }) =>
      classesApi.bookClass(enrollmentId, slotId, day),
    onSuccess: refresh,
    onError: refresh, // the class filled meanwhile
  })
}

export function useDropClass() {
  const refresh = useRefreshClasses()
  return useMutation({
    mutationFn: ({ enrollmentId, slotId, day }: { enrollmentId: string; slotId: string; day: string }) =>
      classesApi.dropClass(enrollmentId, slotId, day),
    onSuccess: refresh,
  })
}

export function useLeaveWaitlist() {
  const refresh = useRefreshClasses()
  return useMutation({ mutationFn: classesApi.leaveWaitlist, onSuccess: refresh, onError: refresh })
}
