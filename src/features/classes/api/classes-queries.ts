import { queryOptions } from '@tanstack/react-query'

import type { EnrollmentStatus } from '../model/classes'
import { classesApi } from './classes-api'

// The mutations invalidate by these keys: change both together
export const classesKeys = {
  all: ['classes'] as const,
  timetables: () => [...classesKeys.all, 'timetable'] as const,
  timetable: (from: string, to: string) => [...classesKeys.timetables(), from, to] as const,
  plans: () => [...classesKeys.all, 'plans'] as const,
  enrollments: () => [...classesKeys.all, 'enrollments'] as const,
  enrollmentList: (statuses: EnrollmentStatus[] | undefined) => [...classesKeys.enrollments(), statuses] as const,
  clientEnrollments: (clientId: string) => [...classesKeys.enrollments(), 'client', clientId] as const,
  settings: () => [...classesKeys.all, 'settings'] as const,
  rosters: () => [...classesKeys.all, 'roster'] as const,
  roster: (slotId: string, day: string) => [...classesKeys.rosters(), slotId, day] as const,
}

export const classesQueries = {
  // The timetable's slots with the seats taken on each day they meet in the range: what the weekly grid shows
  timetable: (from: string, to: string) =>
    queryOptions({ queryKey: classesKeys.timetable(from, to), queryFn: () => classesApi.getTimetable(from, to) }),
  plans: () => queryOptions({ queryKey: classesKeys.plans(), queryFn: classesApi.listPlans }),
  settings: () => queryOptions({ queryKey: classesKeys.settings(), queryFn: classesApi.getSettings }),
  enrollments: (statuses?: EnrollmentStatus[]) =>
    queryOptions({
      queryKey: classesKeys.enrollmentList(statuses),
      queryFn: () => classesApi.listEnrollments(statuses),
    }),
  clientEnrollments: (clientId: string) =>
    queryOptions({
      queryKey: classesKeys.clientEnrollments(clientId),
      queryFn: () => classesApi.listClientEnrollments(clientId),
    }),
  // Never kept: a roster someone just changed must not be shown stale
  roster: (slotId: string, day: string) =>
    queryOptions({
      queryKey: classesKeys.roster(slotId, day),
      queryFn: () => classesApi.getRoster(slotId, day),
      gcTime: 0,
    }),
}
