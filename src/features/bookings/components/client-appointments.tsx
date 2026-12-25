import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { Badge } from '@/shared/components/ui/badge'
import { t } from '@/shared/i18n'
import { formatShortDate } from '@/shared/lib'

import { bookingQueries } from '../api/booking-queries'
import { APPOINTMENT_STATUS_LABELS, appointmentTimeLabel } from '../model/booking'

interface ClientAppointmentsProps {
  clientId: string
}

// A client's appointments, newest first. Only for a business with the appointments module: its route says no otherwise
export function ClientAppointments({ clientId }: ClientAppointmentsProps) {
  const { data: appointments, isPending, isError } = useQuery(bookingQueries.clientAppointments(clientId))

  if (isPending) return <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The appointments could not be loaded.')}
      </p>
    )
  }
  if (appointments.length === 0) return <p className="text-body-sm text-muted-foreground">{t('No appointments yet.')}</p>

  return (
    <ul className="flex flex-col gap-1">
      {appointments.map((appointment) => {
        const lines = (
          <>
            <span className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-medium">{appointment.name}</span>
              <Badge variant="secondary">{APPOINTMENT_STATUS_LABELS[appointment.status]}</Badge>
            </span>
            <span className="text-body-sm text-muted-foreground">
              <time dateTime={appointment.day}>{formatShortDate(`${appointment.day}T00:00:00`)}</time>{' '}
              {appointmentTimeLabel(appointment)}
              {appointment.status === 'BOOKED' && appointment.confirmation === 'CONFIRMED' && t(' · coming')}
            </span>
          </>
        )
        // One a member booked for a client who never wrote has no chat to open
        return (
          <li key={appointment.id}>
            {appointment.chat_id ? (
              <Link
                to="/chats/$chatId"
                params={{ chatId: appointment.chat_id }}
                className="flex flex-col gap-0.5 rounded-lg p-2 outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {lines}
              </Link>
            ) : (
              <div className="flex flex-col gap-0.5 p-2">{lines}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
