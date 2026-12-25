import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { classesQueries, ENROLLMENT_STATUS_LABELS, EnrollmentsTable, type Enrollment, type EnrollmentStatus } from '@/features/classes'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { t } from '@/shared/i18n'

type Shown = EnrollmentStatus | 'ALL'

const SHOWN_LABELS: Record<Shown, string> = { ALL: t('All'), ...ENROLLMENT_STATUS_LABELS }

interface EnrollmentsTabProps {
  onOpen: (enrollment: Enrollment) => void
}

// The enrollments, all or in one status. What was loaded with the page is the whole list; a status asks again
export function EnrollmentsTab({ onOpen }: EnrollmentsTabProps) {
  const [shown, setShown] = useState<Shown>('ALL')
  const { data: enrollments, isPending, isError } = useQuery(
    classesQueries.enrollments(shown === 'ALL' ? undefined : [shown]),
  )

  return (
    <div className="flex flex-col gap-4">
      <LabelledSelect id="enrollments-status" label={t('Show')} value={shown} options={SHOWN_LABELS} onChange={setShown} />
      {isPending && <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('The enrollments could not be loaded.')}
        </p>
      )}
      {enrollments && <EnrollmentsTable enrollments={enrollments} onOpen={onOpen} />}
    </div>
  )
}
