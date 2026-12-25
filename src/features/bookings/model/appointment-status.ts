import { t } from '@/shared/i18n'

import { APPOINTMENT_STATUS_LABELS, type AgendaAppointment } from './booking'

// How an appointment is colored: its status, and for a booked one whether the client said they're coming
export type AppointmentTone = 'waiting' | 'coming' | 'completed' | 'no-show' | 'cancelled'

export const TONE_LABELS: Record<AppointmentTone, string> = {
  waiting: APPOINTMENT_STATUS_LABELS.BOOKED,
  coming: t('Booked, coming'),
  completed: APPOINTMENT_STATUS_LABELS.COMPLETED,
  'no-show': APPOINTMENT_STATUS_LABELS.NO_SHOW,
  cancelled: APPOINTMENT_STATUS_LABELS.CANCELLED,
}

export function appointmentTone(appointment: Pick<AgendaAppointment, 'status' | 'confirmation'>): AppointmentTone {
  switch (appointment.status) {
    case 'COMPLETED':
      return 'completed'
    case 'NO_SHOW':
      return 'no-show'
    case 'CANCELLED':
      return 'cancelled'
    case 'BOOKED':
      return appointment.confirmation === 'CONFIRMED' ? 'coming' : 'waiting'
  }
}

// Who an appointment or an order is for
export function clientLabel(who: Pick<AgendaAppointment, 'client_name' | 'client_phone_number'>) {
  return who.client_name ?? who.client_phone_number ?? t('Unknown client')
}

// Whether the appointment's start is behind, in the business's zone: when it may be closed as completed or no-show,
// and no longer be dragged
export function hasStarted(appointment: Pick<AgendaAppointment, 'day' | 'start'>, timezone: string, now: Date) {
  const local = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const part = (type: string) => local.find((candidate) => candidate.type === type)?.value ?? ''
  const nowLocal = `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}:${part('second')}`
  return `${appointment.day}T${appointment.start}` <= nowLocal
}

// What the closed appointments of a range say about the people who didn't come
export function attendanceOf(appointments: Pick<AgendaAppointment, 'status'>[]) {
  const completed = appointments.filter((appointment) => appointment.status === 'COMPLETED').length
  const noShows = appointments.filter((appointment) => appointment.status === 'NO_SHOW').length
  const closed = completed + noShows
  return { completed, noShows, noShowPercent: closed === 0 ? null : Math.round((noShows / closed) * 100) }
}
