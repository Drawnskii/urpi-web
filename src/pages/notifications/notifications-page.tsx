import { useSuspenseQuery } from '@tanstack/react-query'

import { authQueries } from '@/features/auth'
import {
  NotificationChoices,
  PushSettings,
  QuietHoursForm,
  SendTestButton,
  SoundSwitch,
  TeamAlerts,
  WhatsAppAlerts,
} from '@/features/notifications'
import { can, useCurrentTenant } from '@/features/tenants'

export function NotificationsPage() {
  const { data: user } = useSuspenseQuery(authQueries.me())
  const tenant = useCurrentTenant()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>Notifications</h1>
        <p className="text-muted-foreground">
          What Urpi tells you about. These choices are yours: your teammates make their own. The owner can limit
          WhatsApp alerts, which the business pays for.
        </p>
      </header>
      <section className="flex flex-col gap-3">
        <h2>Events</h2>
        <NotificationChoices />
      </section>
      <section className="flex flex-col gap-3">
        <h2>WhatsApp alerts</h2>
        <p className="text-muted-foreground">
          If nobody reacts for a few minutes, Urpi writes to your own WhatsApp: at most one alert of each kind per
          chat an hour.
        </p>
        <WhatsAppAlerts />
      </section>
      {can(tenant, 'MANAGE_TEAM') && (
        <section className="flex flex-col gap-3">
          <h2>Your team’s WhatsApp alerts</h2>
          <p className="text-muted-foreground">
            Each alert is billed to your business. Switch off what you don’t want to pay for.
          </p>
          <TeamAlerts />
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h2>Quiet hours</h2>
        <p className="text-muted-foreground">
          In these hours only urgent events interrupt you. The rest wait for you quietly. Emails arrive at any hour.
        </p>
        <QuietHoursForm />
      </section>
      <section className="flex flex-col gap-3">
        <h2>Push on this device</h2>
        <p className="text-muted-foreground">
          Get told when a client needs you, with Urpi closed: your phone or computer shows it.
        </p>
        <PushSettings userId={user.id} />
      </section>
      <section className="flex flex-col gap-3">
        <h2>Sound</h2>
        <p className="text-muted-foreground">
          Only in this browser, while Urpi is open and after you’ve clicked in the page.
        </p>
        <SoundSwitch />
      </section>
      <section className="flex flex-col gap-3">
        <h2>Test</h2>
        <p className="text-muted-foreground">Send yourself a notification to check that they reach you.</p>
        <SendTestButton />
      </section>
    </div>
  )
}
