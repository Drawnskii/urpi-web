import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Skeleton } from '@/shared/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { formatMoney } from '@/shared/lib'

import { statsQueries } from '../api/stats-queries'
import { DEFINITIONS } from '../model/definitions'
import {
  changeOf,
  formatCount,
  formatDuration,
  formatMoneyList,
  formatPercent,
  hasActivity,
  PERIODS,
  periodRange,
  type Compared,
  type Period,
  type StatsSummary,
} from '../model/stats'
import { DayBars } from './day-bars'
import { StatCard } from './stat-card'

// The change of a number between the two periods
function moved<T>(compared: Compared<T>, pick: (numbers: T) => number | null) {
  const [current, previous] = [pick(compared.current), pick(compared.previous)]
  return current === null || previous === null ? null : changeOf(current, previous)
}

// What the business is doing, for the days chosen beside the same number of days before: only the cards of the
// modules it has on, and while nothing has happened yet, a note instead of zeros
export function StatsDashboard() {
  const [period, setPeriod] = useState<Period>('30d')
  const { data: summary, isPending, isError } = useQuery(statsQueries.summary(periodRange(period)))

  return (
    <section aria-labelledby="stats-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="stats-title" className="text-h3">
          How your business is doing
        </h2>
        <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
          <TabsList>
            {PERIODS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {isPending && <StatsSkeleton />}
      {isError && <p className="text-body-sm text-destructive">The numbers could not be loaded. Try again.</p>}
      {summary &&
        (hasActivity(summary) ? (
          <StatsCards summary={summary} />
        ) : (
          <p className="rounded-xl border bg-card p-4 text-muted-foreground">
            Nothing to count yet in these days. Once your clients write to your WhatsApp number, their conversations, deals
            and orders show up here.
          </p>
        ))}
    </section>
  )
}

function StatsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="h-28 rounded-xl" />
      ))}
    </div>
  )
}

function StatsCards({ summary }: { summary: StatsSummary }) {
  const { chats, new_clients, leads, orders, appointments, classes } = summary
  const revenue = summary.revenue_per_day.at(0)

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Conversations"
          help={DEFINITIONS.conversations}
          value={formatCount(chats.current.conversations)}
          change={moved(chats, (each) => each.conversations)}
        />
        <StatCard
          label="New clients"
          help={DEFINITIONS.newClients}
          value={formatCount(new_clients.current)}
          change={changeOf(new_clients.current, new_clients.previous)}
        />
        <StatCard
          label="Answered by Urpi"
          help={DEFINITIONS.answeredByAgent}
          value={formatPercent(chats.current.answered_by_agent)}
          change={moved(chats, (each) => each.answered_by_agent)}
        />
        <StatCard
          label="First response time"
          help={DEFINITIONS.firstResponse}
          value={formatDuration(chats.current.median_first_reply_seconds)}
          change={moved(chats, (each) => each.median_first_reply_seconds)}
        />
        <StatCard
          label="Leads"
          help={DEFINITIONS.leads}
          value={formatCount(leads.current.new)}
          change={moved(leads, (each) => each.new)}
          detail={`${leads.current.won} won · ${leads.current.lost} lost · ${formatPercent(leads.current.win_rate)} win rate${
            leads.current.won_value.length ? ` · ${formatMoneyList(leads.current.won_value)}` : ''
          }`}
        />
        {orders && (
          <StatCard
            label="Orders"
            help={DEFINITIONS.orders}
            value={formatCount(orders.current.placed)}
            change={moved(orders, (each) => each.placed)}
            detail={formatMoneyList(orders.current.revenue)}
          />
        )}
        {appointments && (
          <StatCard
            label="Appointments"
            help={DEFINITIONS.appointments}
            value={formatCount(appointments.current.scheduled)}
            change={moved(appointments, (each) => each.scheduled)}
            detail={`${appointments.current.completed} done · ${formatPercent(appointments.current.no_show_rate)} no-show · ${appointments.current.cancelled} cancelled`}
          />
        )}
        {classes && (
          <StatCard
            label="Enrollments"
            help={DEFINITIONS.classes}
            value={formatCount(classes.current.enrollments)}
            change={moved(classes, (each) => each.enrollments)}
            detail={formatMoneyList(classes.current.revenue)}
          />
        )}
        <StatCard
          label="Messages used"
          help={DEFINITIONS.messagesUsed}
          value={formatCount(chats.current.agent_messages)}
          change={moved(chats, (each) => each.agent_messages)}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DayBars
          title="Conversations per day"
          days={summary.conversations_per_day.map(({ day, count }) => ({ day, value: count }))}
          format={formatCount}
        />
        {revenue && (
          <DayBars
            title={`Revenue per day, ${revenue.currency}`}
            days={revenue.days.map(({ day, amount }) => ({ day, value: Number(amount) }))}
            format={(value) => formatMoney(String(value), revenue.currency)}
          />
        )}
      </div>
    </div>
  )
}
