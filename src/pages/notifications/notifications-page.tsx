import { NotificationChoices, QuietHoursForm, SendTestButton, SoundSwitch } from '@/features/notifications'

export function NotificationsPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>Notifications</h1>
        <p className="text-muted-foreground">
          What Urpi tells you about. These choices are yours alone: your teammates make their own.
        </p>
      </header>
      <section className="flex flex-col gap-3">
        <h2>Events</h2>
        <NotificationChoices />
      </section>
      <section className="flex flex-col gap-3">
        <h2>Quiet hours</h2>
        <p className="text-muted-foreground">
          In these hours only urgent events interrupt you. The rest wait for you quietly.
        </p>
        <QuietHoursForm />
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
