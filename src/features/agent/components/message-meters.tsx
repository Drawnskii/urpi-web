import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

import { PaymentMethodCard } from '@/features/whatsapp-connection'
import { Button } from '@/shared/components/ui/button'
import { Progress } from '@/shared/components/ui/progress'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'
import { formatCount } from '@/shared/lib'

import { useChangeAgentSettings } from '../api/agent-mutations'
import { agentQueries } from '../api/agent-queries'
import {
  BUDGET_PAUSE_NOTICE,
  freeTierWarning,
  isNearLimit,
  meterPercent,
  pausedBy,
  type AgentUsage,
  type MessageMeter,
} from '../model/agent-usage'

interface MessageMetersProps {
  // What ends or renews, for the line under the plan's meter ("Renews 4 Jan"): the page knows it from the plan
  periodNote?: string | null
}

// The two meters on the messages: the plan's agent messages (D-3), which stop the agent when they're used, and
// Meta's free ones, which stop WhatsApp delivering unless the business has a payment method (D-11)
export function MessageMeters({ periodNote }: MessageMetersProps) {
  const { data: usage, isPending, isError } = useQuery(agentQueries.usage())

  if (isPending) return <Skeleton aria-hidden="true" className="h-28 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The message counts could not be loaded. Try again.')}
      </p>
    )
  }
  if (!usage.messages && !usage.free_tier) return null

  return (
    <section aria-labelledby="meters-title" className="flex flex-col gap-3">
      <h2 id="meters-title">{t('Messages')}</h2>
      {pausedBy(usage) === 'BUDGET' && <output className="block text-body-sm font-medium">{BUDGET_PAUSE_NOTICE}</output>}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {usage.messages && <PlanMeter meter={usage.messages} periodNote={periodNote} />}
        {usage.free_tier && <FreeTierMeter usage={usage} meter={usage.free_tier} />}
      </div>
    </section>
  )
}

function PlanMeter({ meter, periodNote }: { meter: MessageMeter; periodNote?: string | null }) {
  return (
    <MeterCard title={t('Agent messages this period')} meter={meter} note={periodNote}>
      {meter.left === 0 ? (
        <output className="block text-body-sm font-medium">
          {t('They are used up: your team answers every chat until the next period. Incoming messages are still kept.')}
        </output>
      ) : (
        isNearLimit(meter) && (
          <output className="block text-body-sm">
            {t('Almost used up. Past {count}, the agent stops and your team answers.', { count: formatCount(meter.limit) })}
          </output>
        )
      )}
    </MeterCard>
  )
}

function FreeTierMeter({ usage, meter }: { usage: AgentUsage; meter: MessageMeter }) {
  const warning = freeTierWarning(usage)

  return (
    <MeterCard
      title={t('WhatsApp\'s free messages this month')}
      meter={meter}
      note={t('The agent\'s and your team\'s replies count together.')}
    >
      {usage.has_card ? (
        <p className="text-body-sm text-muted-foreground">
          {t('Your payment method at Meta covers the messages past {count}: WhatsApp bills them to your business.', { count: formatCount(meter.limit) })}
        </p>
      ) : (
        warning && <FreeTierWarning warning={warning} left={meter.left} />
      )}
    </MeterCard>
  )
}

// Without a payment method, Meta stops delivering at the limit: first a way to keep what is left for the team, then
// the way to add one
function FreeTierWarning({ warning, left }: { warning: 'RUNNING_OUT' | 'SPENT'; left: number }) {
  return warning === 'SPENT' ? (
    <PaymentMethodCard />
  ) : (
    <output className="flex flex-col items-start gap-2 text-body-sm">
      <p>
        {t('{count} left. At 1,000 WhatsApp stops delivering your messages unless you add a payment method at Meta. You can also keep what is left for your team.', { count: formatCount(left) })}
      </p>
      <TurnAgentOffButton />
    </output>
  )
}

function TurnAgentOffButton() {
  const { data: settings } = useQuery(agentQueries.settings())
  const change = useChangeAgentSettings()
  if (!settings || settings.mode === 'OFF') return null

  return (
    <Button
      writes
      type="button"
      variant="outline"
      size="sm"
      disabled={change.isPending}
      onClick={() => change.mutate({ ...settings, mode: 'OFF' }, { onError: (error) => toast.error(error.message) })}
    >
      {t('Turn the agent off')}
    </Button>
  )
}

function MeterCard({ title, meter, note, children }: { title: string; meter: MessageMeter; note?: string | null; children?: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <h3 className="text-body-sm text-muted-foreground">{title}</h3>
      <p className="text-h2 tabular-nums">
        {formatCount(meter.used)} <span className="text-body text-muted-foreground">{t('of {count}', { count: formatCount(meter.limit) })}</span>
      </p>
      <Progress value={meterPercent(meter)} aria-label={title} />
      {note && <p className="text-body-sm text-muted-foreground">{note}</p>}
      {children}
    </section>
  )
}
