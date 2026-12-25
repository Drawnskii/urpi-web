import { useQuery } from '@tanstack/react-query'
import { XIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'
import { addDays, rangeLabel, windowsLabel } from '@/shared/lib'

import { useRemoveScheduleOverrides } from '../api/tenant-mutations'
import { tenantQueries } from '../api/tenant-queries'

// How far ahead the list looks: what the backend answers at once
const AHEAD_DAYS = 61

interface ScheduleOverrideListProps {
  today: string // in the business's zone
  canManage: boolean
}

// The coming dates that don't follow the week's hours, each with the way back to them
export function ScheduleOverrideList({ today, canManage }: ScheduleOverrideListProps) {
  const { data: days, isError } = useQuery(tenantQueries.scheduleOverrides(today, addDays(today, AHEAD_DAYS)))
  const remove = useRemoveScheduleOverrides()

  if (isError) return <p className="text-body-sm text-muted-foreground">{t('The dates didn’t load. Try again in a moment.')}</p>
  if (!days) return <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
  if (days.length === 0) return <p className="text-body-sm text-muted-foreground">{t('None in the next two months.')}</p>

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {days.map(({ day, windows, reason }) => (
        <li key={day} className="flex items-center gap-3 px-3 py-2 text-body-sm">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-medium">{rangeLabel('day', day)}</span>
            <span className="text-muted-foreground">
              {windowsLabel(windows)}
              {reason && ` · ${reason}`}
            </span>
          </div>
          {canManage && (
            <Button
              writes
              variant="ghost"
              size="icon-sm"
              aria-label={t('Back to the week\'s hours on {rangeLabel}', { rangeLabel: rangeLabel('day', day) })}
              disabled={remove.isPending}
              onClick={() => remove.mutate({ from: day, to: day }, { onError: (error) => toast.error(error.message) })}
            >
              <XIcon aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
