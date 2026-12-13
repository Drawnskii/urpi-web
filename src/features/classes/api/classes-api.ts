import { http } from '@/shared/api'

import type {
  AttendanceStatus,
  ClassDayInput,
  ClassDayResult,
  ClassesSettings,
  ClassType,
  ClassTypeChange,
  CourseCancelled,
  EnrollInput,
  Enrollment,
  EnrollmentStatus,
  JoinWaitlistInput,
  Plan,
  PlanInput,
  Roster,
  Slot,
  SlotInput,
  Timetable,
  WaitlistEntry,
} from '../model/classes'

// Every route answers 403 BusinessModuleOffError while the business has no classes module. The setup (class types,
// slots, plans) also needs MANAGE_BUSINESS: 403 MissingPermissionError; reading it is every member's
export const classesApi = {
  // The class types and the weekly slots, and for a range of days (both included, at most 62) the seats taken on each
  // day a slot meets. 422 InvalidSlotError (a range of 0 or more than 62 days)
  getTimetable: (from: string, to: string) => http<Timetable>('/classes/timetable', { params: { from, to } }),

  // 201. 409 DuplicateClassTypeError; 422 InvalidClassTypeError
  addClassType: (input: { name: string; description: string | null }) =>
    http<ClassType>('/classes/class-types', { method: 'POST', body: input }),

  // Whole, like the answer. 404 ClassTypeNotFoundError; 409 DuplicateClassTypeError
  changeClassType: (classTypeId: string, input: ClassTypeChange) =>
    http<ClassType>(`/classes/class-types/${classTypeId}`, { method: 'PUT', body: input }),

  // 201. 404 ClassTypeNotFoundError (missing or switched off); 422 InvalidSlotError
  addSlot: (input: SlotInput) => http<Slot>('/classes/slots', { method: 'POST', body: input }),

  // 404 SlotNotFoundError, ClassTypeNotFoundError; 409 SlotInUseError (seats are held: its weekday stays, and its seats
  // can't be fewer than are taken); 422 InvalidSlotError
  changeSlot: (slotId: string, input: SlotInput & { is_active: boolean }) =>
    http<Slot>(`/classes/slots/${slotId}`, { method: 'PUT', body: input }),

  // The plans by name, each with how many are enrolled from today on and what they paid
  listPlans: () => http<Plan[]>('/classes/plans', { params: { stats: true } }),

  // 201. 404 ClassTypeNotFoundError; 422 InvalidPlanError
  addPlan: (input: PlanInput) => http<Plan>('/classes/plans', { method: 'POST', body: input }),

  // Its enrollments keep what they were sold. 404 PlanNotFoundError, ClassTypeNotFoundError; 422 InvalidPlanError
  changePlan: (planId: string, input: PlanInput & { is_active: boolean }) =>
    http<Plan>(`/classes/plans/${planId}`, { method: 'PUT', body: input }),

  // Newest period first, a hundred at most: all, or in those statuses
  listEnrollments: (statuses?: EnrollmentStatus[]) =>
    http<Enrollment[]>('/classes/enrollments', { params: { status: statuses, limit: 100 } }),

  // A client's, newest period first
  listClientEnrollments: (clientId: string) =>
    http<Enrollment[]>('/classes/enrollments', { params: { client_id: clientId, limit: 100 } }),

  // 201. 404 PlanNotFoundError, SlotNotFoundError; 409 ClassFullError (the message names the class and the day),
  // ClientAlreadyEnrolledError; 422 InvalidEnrollmentError, PlanLimitError
  enroll: (input: EnrollInput) => http<Enrollment>('/classes/enrollments', { method: 'POST', body: input }),

  // 404 EnrollmentNotFoundError; 400 InvalidEnrollmentTransitionError (cancelled)
  confirmEnrollment: (enrollmentId: string) =>
    http<Enrollment>(`/classes/enrollments/${enrollmentId}/confirm`, { method: 'POST' }),

  // What the client has paid in all: the payment status follows. 422 InvalidEnrollmentError (more than the total)
  recordPayment: (enrollmentId: string, amountPaid: string) =>
    http<Enrollment>(`/classes/enrollments/${enrollmentId}/payment`, {
      method: 'PUT',
      body: { amount_paid: amountPaid },
    }),

  // 422 InvalidEnrollmentError (nothing was paid)
  refundEnrollment: (enrollmentId: string) =>
    http<Enrollment>(`/classes/enrollments/${enrollmentId}/refund`, { method: 'POST' }),

  // Its seats are free, and offered to the first in line. 400 InvalidEnrollmentTransitionError (already cancelled)
  cancelEnrollment: (enrollmentId: string) =>
    http<Enrollment>(`/classes/enrollments/${enrollmentId}/cancel`, { method: 'POST' }),

  // A flexible plan's class on a day. 201. 409 ClassFullError; 422 InvalidEnrollmentError, PlanLimitError
  bookClass: (enrollmentId: string, slotId: string, day: string) =>
    http<Enrollment>(`/classes/enrollments/${enrollmentId}/classes`, {
      method: 'POST',
      body: { slot_id: slotId, day },
    }),

  // 422 InvalidEnrollmentError (that class isn't booked)
  dropClass: (enrollmentId: string, slotId: string, day: string) =>
    http<Enrollment>(`/classes/enrollments/${enrollmentId}/classes`, {
      method: 'DELETE',
      params: { slot_id: slotId, day },
    }),

  // Who comes to a class on a day, and who waits. 404 SlotNotFoundError; 422 InvalidSlotError (not the slot's weekday)
  getRoster: (slotId: string, day: string) => http<Roster>('/classes/roster', { params: { slot_id: slotId, day } }),

  // Cancels, moves or puts back one class on one date (no kind): the clients with a seat are told by the business's
  // template, once each. Needs the day to be today or later. 404 SlotNotFoundError; 422 InvalidSlotError
  changeClassDay: (slotId: string, day: string, input: ClassDayInput) =>
    http<ClassDayResult>(`/classes/slots/${slotId}/days/${day}`, { method: 'PUT', body: input }),

  // Marks who came to a class on a day, or clears the mark (no status). 409 AttendanceNotTrackedError
  recordAttendance: (slotId: string, day: string, enrollmentId: string, status: AttendanceStatus | null) =>
    http<{ status: AttendanceStatus | null }>(`/classes/slots/${slotId}/days/${day}/attendance/${enrollmentId}`, {
      method: 'PUT',
      body: { status },
    }),

  getSettings: () => http<ClassesSettings>('/classes/settings'),

  // Whole. For who manages the business
  changeSettings: (input: ClassesSettings) => http<ClassesSettings>('/classes/settings', { method: 'PUT', body: input }),

  // Cancels a plan's period for everyone enrolled, frees their seats and tells each client. For who manages the
  // business. 404 PlanNotFoundError; 422 InvalidEnrollmentError (the period is over, or nobody is enrolled in it)
  cancelCourse: (planId: string, day: string) =>
    http<CourseCancelled>(`/classes/plans/${planId}/cancel-period`, { method: 'POST', body: { day } }),

  // Puts a client in line for a full class. 201. 409 SeatsAvailableError (it has seats: enroll instead),
  // ClientAlreadyEnrolledError; 422 InvalidEnrollmentError
  joinWaitlist: (input: JoinWaitlistInput) => http<WaitlistEntry>('/classes/waitlist', { method: 'POST', body: input }),

  // Takes a client out of the line; a seat offered to them goes to the next. 400 InvalidEnrollmentTransitionError
  leaveWaitlist: (entryId: string) => http<WaitlistEntry>(`/classes/waitlist/${entryId}`, { method: 'DELETE' }),
}
