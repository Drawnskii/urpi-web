import { useQuery } from '@tanstack/react-query'

import { formatShortDate } from '@/shared/lib'

import { classesQueries } from '../api/classes-queries'
import { EnrollmentBadges } from './enrollment-badges'

interface ClientEnrollmentsProps {
  clientId: string
}

// A client's enrollments, newest period first. Only for a business with the classes module: its route says no otherwise
export function ClientEnrollments({ clientId }: ClientEnrollmentsProps) {
  const { data: enrollments, isPending, isError } = useQuery(classesQueries.clientEnrollments(clientId))

  if (isPending) return <p className="text-body-sm text-muted-foreground">Loading…</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The enrollments could not be loaded.
      </p>
    )
  }
  if (enrollments.length === 0) return <p className="text-body-sm text-muted-foreground">No enrollments yet.</p>

  return (
    <ul className="flex flex-col gap-1">
      {enrollments.map((enrollment) => (
        <li key={enrollment.id} className="flex flex-col gap-1 p-2">
          <span className="font-medium">{enrollment.plan_name}</span>
          <span className="text-body-sm text-muted-foreground">
            {formatShortDate(`${enrollment.period_start}T00:00:00`)} –{' '}
            {formatShortDate(`${enrollment.period_end}T00:00:00`)}
            {enrollment.seats > 1 && ` · ${enrollment.seats} seats`}
          </span>
          <EnrollmentBadges enrollment={enrollment} />
        </li>
      ))}
    </ul>
  )
}
