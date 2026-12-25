import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { t } from '@/shared/i18n'
import { formatCost, formatCount } from '@/shared/lib'

import { statsQueries } from '../api/stats-queries'
import { DEFINITIONS } from '../model/definitions'
import { periodRange, type Period } from '../model/stats'
import { PURPOSE_LABELS, type UsageSummary } from '../model/usage'
import { DayBars } from './day-bars'
import { PeriodTabs } from './period-tabs'
import { StatCard } from './stat-card'

// What the AI that works for the business cost over the days chosen: the total, one reply, each day and what it
// went on. The owner's (the backend refuses everyone else)
export function AgentUsage() {
  const [period, setPeriod] = useState<Period>('30d')
  const { data: usage, isPending, isError } = useQuery(statsQueries.usage(periodRange(period)))

  return (
    <section aria-labelledby="usage-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="usage-title" className="text-h3">
          {t('What Urpi cost')}
        </h2>
        <PeriodTabs period={period} onChange={setPeriod} />
      </div>
      {isPending && <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('The usage could not be loaded. Try again.')}
        </p>
      )}
      {usage &&
        (usage.by_purpose.length > 0 ? (
          <UsageNumbers usage={usage} />
        ) : (
          <p className="rounded-xl border bg-card p-4 text-muted-foreground">
            {t('Urpi has done nothing for you in these days, so there is no cost to show.')}
          </p>
        ))}
    </section>
  )
}

function UsageNumbers({ usage }: { usage: UsageSummary }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('AI cost')}
          help={DEFINITIONS.aiCost}
          value={formatCost(usage.cost_usd)}
          detail={t('{cost} saved by caching', { cost: formatCost(usage.saved_by_cache_usd) })}
        />
        <StatCard label={t('Replies written')} help={DEFINITIONS.repliesWritten} value={formatCount(usage.replies)} />
        <StatCard
          label={t('Cost per reply')}
          help={DEFINITIONS.costPerReply}
          value={usage.cost_per_reply_usd === null ? '—' : formatCost(usage.cost_per_reply_usd)}
          detail={
            usage.p95_cost_per_reply_usd === null
              ? undefined
              : t('19 of 20 cost {cost} or less', { cost: formatCost(usage.p95_cost_per_reply_usd) })
          }
        />
      </div>
      <DayBars
        title={t('Cost per day')}
        days={usage.days.map(({ day, cost_usd }) => ({ day, value: Number(cost_usd) }))}
        format={formatCost}
      />
      <section aria-labelledby="usage-purposes" className="flex flex-col gap-2">
        <h3 id="usage-purposes" className="text-h4">
          {t('Where it goes')}
        </h3>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('What for')}</TableHead>
                <TableHead className="text-right">{t('Calls')}</TableHead>
                <TableHead className="text-right">{t('Cost')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usage.by_purpose.map(({ purpose, calls, failed, cost_usd }) => (
                <TableRow key={purpose}>
                  <TableCell className="whitespace-normal">{PURPOSE_LABELS[purpose]}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(calls)}
                    {failed > 0 && <span className="text-muted-foreground">{' '}{t('({count} failed)', { count: formatCount(failed) })}</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatCost(cost_usd)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  )
}
