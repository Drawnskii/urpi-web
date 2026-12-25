import { useQuery } from '@tanstack/react-query'

import { DayBars, formatDuration, formatPercent, StatCard } from '@/features/stats'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip'
import { formatCost, formatCount } from '@/shared/lib'

import { platformQueries } from '../api/platform-queries'
import {
  AI_OPERATION_LABELS,
  failureLabel,
  formatLatency,
  PLATFORM_DEFINITIONS,
  QUEUE_LABELS,
  WEBHOOK_ERROR_LABELS,
  WEBHOOK_LABELS,
  WORKER_LABELS,
  type Operations,
  type PlatformRange,
  type QueueState,
  type WorkerState,
} from '../model/platform-stats'

// What each worker has waiting right now: a queue past its limit is marked, and said above the rest
function Queues({ queues }: { queues: QueueState[] }) {
  const late = queues.filter((queue) => queue.late)

  return (
    <section aria-labelledby="queues-title" className="flex flex-col gap-2">
      <h3 id="queues-title" className="text-h4">
        Waiting right now
      </h3>
      {late.length > 0 && (
        <p role="alert" className="text-body-sm text-destructive">
          Late: {late.map(({ name }) => QUEUE_LABELS[name].label).join(', ')}. A worker may have stopped.
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {queues.map((queue) => (
          <li key={queue.name} className="flex items-center justify-between gap-2 rounded-xl border bg-card p-4">
            <div className="flex flex-col">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="w-fit text-body font-medium underline decoration-dotted underline-offset-4">{QUEUE_LABELS[queue.name].label}</span>
                </TooltipTrigger>
                <TooltipContent className="max-w-64">{QUEUE_LABELS[queue.name].help}</TooltipContent>
              </Tooltip>
              <span className="text-body-sm text-muted-foreground">
                {queue.waiting === 0 ? 'Nothing waiting' : `Oldest ${formatDuration(queue.oldest_seconds)}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {queue.late && <Badge variant="destructive">Late</Badge>}
              {queue.gave_up > 0 && <Badge variant="destructive">{formatCount(queue.gave_up)} gave up</Badge>}
              <span className="text-h3 tabular-nums">{formatCount(queue.waiting)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

// The background processes, each saying every half a minute that it runs: a silent one is named
function Workers({ workers }: { workers: WorkerState[] }) {
  const stopped = workers.filter((worker) => worker.stopped)

  return (
    <section aria-labelledby="workers-title" className="flex flex-col gap-2">
      <h3 id="workers-title" className="text-h4">
        Workers
      </h3>
      {stopped.length > 0 ? (
        <p role="alert" className="text-body-sm text-destructive">
          Stopped: {stopped.map(({ name }) => WORKER_LABELS[name] ?? name).join(', ')}.
        </p>
      ) : (
        <p className="text-muted-foreground">All {workers.length} are running.</p>
      )}
    </section>
  )
}

function WebhookErrors({ errors }: { errors: Operations['webhook_errors'] }) {
  return (
    <section aria-labelledby="webhooks-title" className="flex flex-col gap-2">
      <h3 id="webhooks-title" className="text-h4">
        Webhook errors
      </h3>
      {errors.length === 0 ? (
        <p className="text-muted-foreground">No webhook failed in these days.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>What happened</TableHead>
                <TableHead className="text-right">Times</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {errors.map(({ provider, kind, count }) => (
                <TableRow key={`${provider}-${kind}`}>
                  <TableCell>{WEBHOOK_LABELS[provider]}</TableCell>
                  <TableCell>{WEBHOOK_ERROR_LABELS[kind]}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(count)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  )
}

// The classifier is a provider apart from the model that writes: its calls and cost are read on their own
function IntentClassification({ operations }: { operations: Operations }) {
  const classification = operations.ai.find(({ operation }) => operation === 'INTENT_CLASSIFICATION')
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <StatCard
        label="Intent classification calls"
        help={PLATFORM_DEFINITIONS.classification}
        value={formatCount(classification?.calls ?? 0)}
      />
      <StatCard
        label="Intent classification cost"
        help={PLATFORM_DEFINITIONS.classification}
        value={formatCost(classification?.cost_usd ?? '0')}
      />
    </div>
  )
}

function AICalls({ operations }: { operations: Operations }) {
  return (
    <section aria-labelledby="ai-title" className="flex flex-col gap-2">
      <h3 id="ai-title" className="text-h4">
        The AI’s calls
      </h3>
      {operations.ai.length === 0 ? (
        <p className="text-muted-foreground">No AI calls in these days.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>For</TableHead>
                <TableHead className="text-right">Calls</TableHead>
                <TableHead className="text-right">Failed</TableHead>
                <TableHead className="text-right">Median</TableHead>
                <TableHead className="text-right">Slowest 1 in 20</TableHead>
                <TableHead className="text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {operations.ai.map((each) => (
                <TableRow key={each.operation}>
                  <TableCell>{AI_OPERATION_LABELS[each.operation] ?? each.operation}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(each.calls)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(each.failed)}
                    {each.failure_rate !== null && each.failed > 0 && (
                      <span className="block text-body-sm text-muted-foreground">{formatPercent(each.failure_rate)}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatLatency(each.median_latency_ms)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatLatency(each.p95_latency_ms)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCost(each.cost_usd)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  )
}

function Failures({ operations }: { operations: Operations }) {
  return (
    <section aria-labelledby="failures-title" className="flex flex-col gap-2">
      <h3 id="failures-title" className="text-h4">
        Failed sends by reason
      </h3>
      {operations.failures.length === 0 ? (
        <p className="text-muted-foreground">No message failed in these days.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reason</TableHead>
                <TableHead>Meta’s code</TableHead>
                <TableHead className="text-right">Messages</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {operations.failures.map(({ reason, code, count }) => (
                <TableRow key={`${reason}-${code}`}>
                  <TableCell>{failureLabel(reason)}</TableCell>
                  <TableCell className="tabular-nums">{code ?? '—'}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(count)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  )
}

// How the platform is running: the queues now, and over the days the messages, the conversations and who answered
// them, the failed sends and the AI's calls with their latency
export function OperationNumbers({ range }: { range: PlatformRange }) {
  const { data: operations, isPending, isError } = useQuery(platformQueries.operations(range))

  if (isPending) return <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The operations could not be loaded. Try again.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Queues queues={operations.queues} />
      <Workers workers={operations.workers} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Conversations" help={PLATFORM_DEFINITIONS.conversations} value={formatCount(operations.conversations)} />
        <StatCard label="Answered by the agent" help={PLATFORM_DEFINITIONS.repliedByAgent} value={formatPercent(operations.replied_by_agent)} />
        <StatCard label="Taken by a person" help={PLATFORM_DEFINITIONS.repliedByMembers} value={formatPercent(operations.replied_by_members)} />
        <StatCard label="First reply" help={PLATFORM_DEFINITIONS.firstReply} value={formatDuration(operations.median_first_reply_seconds)} />
        <StatCard label="Waiting for a person" help={PLATFORM_DEFINITIONS.waiting} value={formatCount(operations.waiting_for_a_person)} />
        <StatCard label="Failed sends" help={PLATFORM_DEFINITIONS.failedSends} value={formatCount(operations.failed_sends)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DayBars
          title="Client messages per day"
          days={operations.messages_per_day.map(({ day, clients }) => ({ day, value: clients }))}
          format={formatCount}
        />
        <DayBars
          title="Messages sent per day"
          days={operations.messages_per_day.map(({ day, agent, members }) => ({ day, value: agent + members }))}
          format={formatCount}
        />
      </div>
      <IntentClassification operations={operations} />
      <DayBars
        title="AI cost per day"
        days={operations.ai_cost_per_day.map(({ day, amount }) => ({ day, value: Number(amount) }))}
        format={formatCost}
      />
      <AICalls operations={operations} />
      <Failures operations={operations} />
      <WebhookErrors errors={operations.webhook_errors} />
      <p className="text-body-sm text-muted-foreground">Days are UTC’s.</p>
    </div>
  )
}
