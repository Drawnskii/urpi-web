import { BusinessModuleList, BusinessTypeForm, can, TeamList, useCurrentTenant } from '@/features/tenants'

export function BusinessPage() {
  const tenant = useCurrentTenant()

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
        {can(tenant, 'MANAGE_TEAM') && (
          <section className="flex min-w-0 flex-col gap-3">
            <h2>Team</h2>
            <TeamList />
          </section>
        )}
      </div>
    </div>
  )
}
