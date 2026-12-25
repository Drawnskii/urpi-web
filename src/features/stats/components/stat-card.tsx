import { InfoIcon, MinusIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip'
import { t } from '@/shared/i18n'

import { formatChange } from '../model/stats'

interface StatCardProps {
  label: string
  help: string
  value: ReactNode
  // How the number moved from the days before: null with nothing to compare to, none for a card that doesn't compare
  change?: number | null
  detail?: ReactNode
}

export function StatCard({ label, help, value, change, detail }: StatCardProps) {
  const Trend = !change ? MinusIcon : change > 0 ? TrendingUpIcon : TrendingDownIcon

  return (
    <section className="flex flex-col gap-1 rounded-xl border bg-card p-4">
      <h3 className="flex items-center gap-1.5 text-body-sm text-muted-foreground">
        {label}
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" aria-label={t('What “{label}” counts', { label })} className="touch-target rounded-full">
              <InfoIcon aria-hidden="true" className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-64">{help}</TooltipContent>
        </Tooltip>
      </h3>
      <p className="text-h2 tabular-nums">{value}</p>
      {change !== undefined && (
        <p className="flex items-center gap-1 text-body-sm text-muted-foreground">
          <Trend aria-hidden="true" className="size-4" />
          {change === null ? t('Nothing to compare to') : t('{change} vs previous days', { change: formatChange(change) ?? '' })}
        </p>
      )}
      {detail && <p className="text-body-sm text-muted-foreground">{detail}</p>}
    </section>
  )
}
