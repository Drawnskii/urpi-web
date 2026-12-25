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
import { t } from '@/shared/i18n'

export function NotificationsPage() {
  const { data: user } = useSuspenseQuery(authQueries.me())
  const tenant = useCurrentTenant()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>{t('Notifications')}</h1>
        <p className="text-muted-foreground">
          {t('What Urpi tells you about. These choices are yours: your teammates make their own. The owner can limit WhatsApp alerts, which the business pays for.')}
        </p>
      </header>
      <section className="flex flex-col gap-3">
        <h2>{t('Events')}</h2>
        <NotificationChoices />
      </section>
      <section className="flex flex-col gap-3">
        <h2>{t('WhatsApp alerts')}</h2>
        <p className="text-muted-foreground">
          {t('If nobody reacts for a few minutes, Urpi writes to your own WhatsApp: at most one alert of each kind per chat an hour.')}
        </p>
        <WhatsAppAlerts />
      </section>
      {can(tenant, 'MANAGE_TEAM') && (
        <section className="flex flex-col gap-3">
          <h2>{t('Your team’s WhatsApp alerts')}</h2>
          <p className="text-muted-foreground">
            {t('Each alert is billed to your business. Switch off what you don’t want to pay for.')}
          </p>
          <TeamAlerts />
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h2>{t('Quiet hours')}</h2>
        <p className="text-muted-foreground">
          {t('In these hours only urgent events interrupt you. The rest wait for you quietly. Emails arrive at any hour.')}
        </p>
        <QuietHoursForm />
      </section>
      <section className="flex flex-col gap-3">
        <h2>{t('Push on this device')}</h2>
        <p className="text-muted-foreground">
          {t('Get told when a client needs you, with Urpi closed: your phone or computer shows it.')}
        </p>
        <PushSettings userId={user.id} />
      </section>
      <section className="flex flex-col gap-3">
        <h2>{t('Sound')}</h2>
        <p className="text-muted-foreground">
          {t('Only in this browser, while Urpi is open and after you’ve clicked in the page.')}
        </p>
        <SoundSwitch />
      </section>
      <section className="flex flex-col gap-3">
        <h2>{t('Test')}</h2>
        <p className="text-muted-foreground">{t('Send yourself a notification to check that they reach you.')}</p>
        <SendTestButton />
      </section>
    </div>
  )
}
