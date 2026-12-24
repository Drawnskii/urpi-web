import { useQuery } from '@tanstack/react-query'

import { billingQueries } from '@/features/billing'
import { BookingSettingsList } from '@/features/bookings'
import { SecuritySection } from '@/features/support'
import { BusinessModuleList, BusinessTypeForm, can, isSupport, TeamList, useCurrentTenant } from '@/features/tenants'

export function BusinessPage() {
  const tenant = useCurrentTenant()
  const { data: entitlements } = useQuery(billingQueries.entitlements())
  // The backend answers booking settings only while the business takes appointments or orders
  const takesBookings = tenant?.modules.some((module) => module === 'APPOINTMENTS' || module === 'ORDERS')

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>Business</h1>
        <p className="text-muted-foreground">What {tenant?.name} does, and what the agent can do for it.</p>
      </header>
      <div className="grid gap-10 md:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-3">
          <h2>Modules</h2>
          <BusinessModuleList />
        </section>
        <section className="flex min-w-0 flex-col gap-3">
          <h2>Type</h2>
          <BusinessTypeForm />
        </section>
        {takesBookings && (
          <section className="flex min-w-0 flex-col gap-3 md:col-span-2">
            <h2>Bookings</h2>
            <BookingSettingsList />
          </section>
        )}
        {can(tenant, 'MANAGE_TEAM') && (
          <section className="flex min-w-0 flex-col gap-3">
            <h2>Team</h2>
            <TeamList seats={entitlements?.seats ?? null} />
          </section>
        )}
        <section className="flex min-w-0 flex-col gap-3 md:col-span-2">
          <h2>Security</h2>
          <SecuritySection canChange={!isSupport(tenant)} /> {/* support reads it and changes none of it */}
        </section>
      </div>
    </div>
  )
}
