import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { billingQueries } from '@/features/billing'
import { BookingSettingsList } from '@/features/bookings'
import { knowledgeQueries, ProfileSection } from '@/features/knowledge'
import { SecuritySection } from '@/features/support'
import {
  BusinessDetailsForm,
  BusinessModuleList,
  BusinessTypeForm,
  can,
  DangerZone,
  isSupport,
  TeamList,
  useCurrentTenant,
  type BusinessModule,
} from '@/features/tenants'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

export function BusinessPage() {
  const tenant = useCurrentTenant()
  const { data: entitlements } = useQuery(billingQueries.entitlements())
  const { data: plans } = useQuery(billingQueries.plans())
  const { data: knowledge } = useSuspenseQuery(knowledgeQueries.document())
  // The backend answers booking settings only while the business takes appointments or orders
  const takesBookings = tenant?.modules.some((module) => module === 'APPOINTMENTS' || module === 'ORDERS')

  // A module the plan lacks has no switch: it says which plan has it
  function outsidePlan(module: BusinessModule) {
    if (!entitlements || entitlements.modules.includes(module)) return null
    const name = plans?.find((plan) => plan.modules.includes(module))?.name
    const text = name ? t('In the {name} plan', { name }) : t('Not in your plan')
    const className = 'shrink-0 text-body-sm'
    if (!can(tenant, 'MANAGE_BILLING') || isSupport(tenant)) {
      return <span className={cn(className, 'text-muted-foreground')}>{text}</span>
    }
    return (
      <Link to="/billing" className={cn(className, 'underline')}>
        {text}
      </Link>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>{t('Business')}</h1>
        <p className="text-muted-foreground">{t('What {name} does, and what the agent can do for it.', { name: tenant?.name ?? '' })}</p>
      </header>
      <div className="grid gap-10 md:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-3 md:col-span-2">
          <h2>{t('Details')}</h2>
          <BusinessDetailsForm />
        </section>
        {/* The address and how to reach it: the same profile the agent answers from */}
        <div className="min-w-0 md:col-span-2">
          <ProfileSection profile={knowledge.profile} canManage={can(tenant, 'MANAGE_AGENT')} />
        </div>
        <section className="flex min-w-0 flex-col gap-3">
          <h2>{t('Modules')}</h2>
          <BusinessModuleList outsidePlan={outsidePlan} />
        </section>
        <section className="flex min-w-0 flex-col gap-3">
          <h2>{t('Type')}</h2>
          <BusinessTypeForm />
        </section>
        {takesBookings && (
          <section className="flex min-w-0 flex-col gap-3 md:col-span-2">
            <h2>{t('Bookings')}</h2>
            <BookingSettingsList />
          </section>
        )}
        {can(tenant, 'MANAGE_TEAM') && (
          <section className="flex min-w-0 flex-col gap-3">
            <h2>{t('Team')}</h2>
            <TeamList seats={entitlements?.seats ?? null} />
          </section>
        )}
        <section className="flex min-w-0 flex-col gap-3 md:col-span-2">
          <h2>{t('Security')}</h2>
          <SecuritySection canChange={!isSupport(tenant)} /> {/* support reads it and changes none of it */}
        </section>
        {tenant && !isSupport(tenant) && (
          <section className="flex min-w-0 flex-col gap-3 md:col-span-2">
            <h2>{t('Danger zone')}</h2>
            <DangerZone businessName={tenant.name} />
          </section>
        )}
      </div>
    </div>
  )
}
