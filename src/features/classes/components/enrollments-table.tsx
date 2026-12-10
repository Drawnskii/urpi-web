import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatShortDate } from '@/shared/lib'

import { clientLabel, type Enrollment } from '../model/classes'
import { EnrollmentBadges } from './enrollment-badges'

interface EnrollmentsTableProps {
  enrollments: Enrollment[]
  onOpen: (enrollment: Enrollment) => void
}

// The enrollments, newest period first: who, in what, for when, how many seats and where each stands
export function EnrollmentsTable({ enrollments, onOpen }: EnrollmentsTableProps) {
  if (enrollments.length === 0) return <p className="text-body-sm text-muted-foreground">No enrollments here.</p>

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Client</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead>Period</TableHead>
          <TableHead className="text-right">Seats</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {enrollments.map((enrollment) => (
          <TableRow key={enrollment.id} className="cursor-pointer" onClick={() => onOpen(enrollment)}>
            <TableCell>
              {/* A button for the keyboard: the row's click opens the enrollment */}
              <button
                type="button"
                className="rounded-sm text-left font-medium underline-offset-2 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {clientLabel(enrollment)}
              </button>
              {enrollment.client_name && enrollment.client_phone_number && (
                <p className="text-body-sm text-muted-foreground tabular-nums">{enrollment.client_phone_number}</p>
              )}
            </TableCell>
            <TableCell>{enrollment.plan_name}</TableCell>
            <TableCell className="whitespace-nowrap">
              {formatShortDate(`${enrollment.period_start}T00:00:00`)} – {formatShortDate(`${enrollment.period_end}T00:00:00`)}
            </TableCell>
            <TableCell className="text-right tabular-nums">{enrollment.seats}</TableCell>
            <TableCell>
              <EnrollmentBadges enrollment={enrollment} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
