import { useQuery } from '@tanstack/react-query'

import { t } from '@/shared/i18n'

import { classesQueries } from '../api/classes-queries'
import { dayLabel } from '../model/classes'
import { EnrollmentBadges } from './enrollment-badges'

interface ClientEnrollmentsProps {
  clientId: string
}

// A client's enrollments, newest period first. Only for a business with the classes module: its route says no otherwise
export function ClientEnrollments({ clientId }: ClientEnrollmentsProps) {
  const { data: enrollments, isPending, isError } = useQuery(classesQueries.clientEnrollments(clientId))

  if (isPending) return <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The enrollments could not be loaded.')}
      </p>
    )
  }
  if (enrollments.length === 0) return <p className="text-body-sm text-muted-foreground">{t('No enrollments yet.')}</p>

  return (
    <ul className="flex flex-col gap-1">
      {enrollments.map((enrollment) => (
        <li key={enrollment.id} className="flex flex-col gap-1 p-2">
          <span className="font-medium">{enrollment.plan_name}</span>
          <span className="text-body-sm text-muted-foreground">
            {dayLabel(enrollment.period_start)} – {dayLabel(enrollment.period_end)}
            {enrollment.seats > 1 && t(' · {seats} seats', { seats: enrollment.seats })}
          </span>
          <EnrollmentBadges enrollment={enrollment} />
        </li>
      ))}
    </ul>
  )
}
