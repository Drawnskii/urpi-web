import { useQuery } from '@tanstack/react-query'

import { ONBOARDING_STEPS, type OnboardingStepKey } from '@/features/onboarding'
import { changeOf, DayBars, StatCard } from '@/features/stats'
import type { BusinessType } from '@/features/tenants'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCount } from '@/shared/lib'

import { platformQueries } from '../api/platform-queries'
import { PLATFORM_DEFINITIONS, type PlatformRange } from '../model/platform-stats'
import { CONNECTION_LABELS, TYPE_LABELS } from '../model/tenants'

function Counts({ title, counts }: { title: string; counts: { label: string; count: number }[] }) {
  return (
    <section className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <h3 className="text-body-sm text-muted-foreground">{title}</h3>
      <ul className="flex flex-col gap-1">
        {counts.map(({ label, count }) => (
          <li key={label} className="flex items-baseline justify-between gap-2">
            <span>{label}</span>
            <span className="tabular-nums">{formatCount(count)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

// How many businesses there are, what state they are in and how they grow: signups against the days before
export function BusinessNumbers({ range }: { range: PlatformRange }) {
  const { data: stats, isPending, isError } = useQuery(platformQueries.businessStats(range))

  if (isPending) return <Skeleton aria-hidden="true" className="h-48 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The business numbers could not be loaded. Try again.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Businesses"
          help={PLATFORM_DEFINITIONS.businesses}
          value={formatCount(stats.businesses)}
          detail={`${formatCount(stats.suspended)} suspended`}
        />
        <StatCard
          label="Signups"
          help={PLATFORM_DEFINITIONS.signups}
          value={formatCount(stats.signups)}
          change={changeOf(stats.signups, stats.previous_signups)}
        />
        <Counts
          title="By WhatsApp"
          counts={stats.by_connection.map(({ key, count }) => ({ label: CONNECTION_LABELS[key as keyof typeof CONNECTION_LABELS] ?? key, count }))}
        />
        <Counts
          title="By type"
          counts={stats.by_type.map(({ key, count }) => ({ label: TYPE_LABELS[key as BusinessType] ?? key, count }))}
        />
      </div>
      <DayBars title="Signups per day" days={stats.signups_per_day.map(({ day, count }) => ({ day, value: count }))} format={formatCount} />
      <Counts
        title="Onboarding: businesses that did each step"
        counts={stats.onboarding.map(({ key, count }) => ({ label: ONBOARDING_STEPS[key as OnboardingStepKey].title, count }))}
      />
      <p className="text-body-sm text-muted-foreground">
        Plans, subscriptions, pilots, MRR and churn arrive with billing: nothing stores them yet.
      </p>
    </div>
  )
}
