import { Badge } from '@/shared/components/ui/badge'

import {
  ENROLLMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type Enrollment,
  type EnrollmentStatus,
  type PaymentStatus,
} from '../model/classes'

const STATUS_VARIANTS: Record<EnrollmentStatus, 'default' | 'secondary' | 'outline'> = {
  RESERVED: 'secondary', // holds its seats, waiting for the business
  CONFIRMED: 'default',
  CANCELLED: 'outline',
}

const PAYMENT_VARIANTS: Record<PaymentStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  PENDING: 'destructive',
  PARTIAL: 'secondary',
  PAID: 'default',
  REFUNDED: 'outline',
}

// Where an enrollment stands and what its client has paid: the words, since a color alone says nothing to everyone
export function EnrollmentBadges({ enrollment }: { enrollment: Pick<Enrollment, 'status' | 'payment_status'> }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      <Badge variant={STATUS_VARIANTS[enrollment.status]}>{ENROLLMENT_STATUS_LABELS[enrollment.status]}</Badge>
      {enrollment.status !== 'CANCELLED' && (
        <Badge variant={PAYMENT_VARIANTS[enrollment.payment_status]}>
          {PAYMENT_STATUS_LABELS[enrollment.payment_status]}
        </Badge>
      )}
    </span>
  )
}
