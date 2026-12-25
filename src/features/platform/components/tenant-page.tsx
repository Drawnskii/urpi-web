import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { PURPOSE_LABELS } from '@/features/stats'
import { BUSINESS_MODULES, BUSINESS_TYPES, COUNTRIES, roleLabel } from '@/features/tenants'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCost, formatCount, formatDateTime, formatShortDate } from '@/shared/lib'

import { platformQueries } from '../api/platform-queries'
import { FEATURE_LABELS } from '../model/config'
import { AGENT_MODE_LABELS, CONNECTION_LABELS, healthFlags, planLine, type TenantPage as Tenant } from '../model/tenants'
import { AdminLink } from './admin-link'
import { SupportPanel } from './support-panel'
import { PendingInvitations, TenantActions } from './tenant-actions'

// One business: how it is, who works there, what it used and what failed, with what staff can do about it
export function TenantPage({ tenantId }: { tenantId: string }) {
  const { data: tenant, isPending, error } = useQuery(platformQueries.tenant(tenantId))

  return (
    <>
      <p>
        <AdminLink href="/" className="touch-target text-body-sm text-muted-foreground underline-offset-4 hover:underline">
          All businesses
        </AdminLink>
      </p>
      {isPending && <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />}
      {error && (
        <p role="alert" className="text-body-sm text-destructive">
          {error.message}
        </p>
      )}
      {tenant && <Details tenant={tenant} />}
    </>
  )
}

function Details({ tenant }: { tenant: Tenant }) {
  const { connection, subscription } = tenant
  const type = BUSINESS_TYPES.find(({ value }) => value === tenant.business_type)?.label
  const modules = BUSINESS_MODULES.filter(({ value }) => tenant.modules.includes(value)).map(({ label }) => label)

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1>{tenant.name}</h1>
        <ul className="flex-row flex-wrap gap-1" aria-label="Attention">
          {healthFlags(tenant).map((flag) => (
            <li key={flag}>
              <Badge variant="destructive">{flag}</Badge>
            </li>
          ))}
        </ul>
        {tenant.suspension_reason && <p className="text-muted-foreground">Suspended because: {tenant.suspension_reason}</p>}
      </div>
      <TenantActions tenant={tenant} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Business">
          <Facts
            facts={{
              Type: type,
              Country: COUNTRIES[tenant.country],
              Modules: modules.join(', ') || 'None',
              Created: formatDateTime(tenant.created_at),
              'Last activity': tenant.last_activity_at ? formatDateTime(tenant.last_activity_at) : '—',
              Agent: AGENT_MODE_LABELS[tenant.agent_mode],
            }}
          />
        </Section>
        <Section title="Plan">
          <Facts
            facts={{
              Status: planLine(subscription),
              Plan: subscription?.plan?.name ?? '—',
              'Pilot until': subscription?.pilot_until ? formatShortDate(subscription.pilot_until) : '—',
              'Paid until': subscription?.current_period_end ? formatShortDate(subscription.current_period_end) : '—',
            }}
          />
        </Section>
        <Section title="WhatsApp">
          <Facts
            facts={{
              Number: connection ? `${connection.phone_number} · ${CONNECTION_LABELS[connection.status]}` : CONNECTION_LABELS.NONE,
              'Payment method at Meta': connection ? (connection.payment_method_ready ? 'Added' : 'Missing') : '—',
              Templates: connection
                ? `${connection.templates_enabled ? 'On' : 'Off'}${connection.templates_override === null ? '' : ' (forced by Urpi)'}`
                : '—',
            }}
          />
        </Section>
        <Section title="This month (UTC)">
          <Facts
            facts={{
              'Agent messages': formatCount(tenant.agent_messages),
              'AI cost': formatCost(tenant.ai_cost_usd),
              'Replies written': formatCount(tenant.replies),
              'Cost per reply': tenant.cost_per_reply_usd === null ? '—' : formatCost(tenant.cost_per_reply_usd),
            }}
          />
          <Items
            empty="Nothing used."
            items={tenant.usage_by_purpose.map(({ purpose, calls, cost_usd }) => ({
              key: purpose,
              text: PURPOSE_LABELS[purpose],
              note: `${formatCount(calls)} calls · ${formatCost(cost_usd)}`,
            }))}
          />
        </Section>
        <Section title="Features">
          <Facts
            facts={Object.fromEntries(
              tenant.features.map(({ flag, enabled, switched }) => [
                FEATURE_LABELS[flag]?.label ?? flag,
                `${enabled ? 'On' : 'Off'}${switched ? ' (set by Urpi)' : ''}`,
              ]),
            )}
          />
        </Section>
        <Section title="Support">
          <SupportPanel tenant={tenant} />
        </Section>
        <Section title="Members">
          <Items
            empty="Nobody."
            items={tenant.members.map(({ email, first_name, last_name, role }) => ({
              key: email,
              text: [first_name, last_name].filter(Boolean).join(' ') || email,
              note: `${email} · ${roleLabel(role)}`,
            }))}
          />
          <PendingInvitations tenant={tenant} />
        </Section>
        <Section title="Templates">
          <Items
            empty="None of its own."
            items={tenant.templates.map(({ id, name, language, category, status }) => ({
              key: id,
              text: `${name} (${language})`,
              note: `${category} · ${status}`,
            }))}
          />
        </Section>
        <Section title="Failed sends, last 7 days">
          <Items
            empty="None."
            items={tenant.recent_failed_sends.map(({ failed_at, reason }, index) => ({
              key: `${failed_at}-${index}`,
              text: reason,
              note: formatDateTime(failed_at),
            }))}
          />
        </Section>
      </div>
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-h4">{title}</h2>
      {children}
    </section>
  )
}

function Facts({ facts }: { facts: Record<string, ReactNode> }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
      {Object.entries(facts).map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-muted-foreground">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Items({ items, empty }: { items: { key: string; text: string; note: string }[]; empty: string }) {
  if (items.length === 0) return <p className="text-body-sm text-muted-foreground">{empty}</p>
  return (
    <ul className="flex flex-col gap-2 text-body-sm">
      {items.map(({ key, text, note }) => (
        <li key={key} className="flex flex-wrap justify-between gap-x-4">
          <span>{text}</span>
          <span className="text-muted-foreground">{note}</span>
        </li>
      ))}
    </ul>
  )
}
