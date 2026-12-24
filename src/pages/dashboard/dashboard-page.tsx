import { Link } from '@tanstack/react-router'

import { OnboardingChecklist } from '@/features/onboarding'
import { StatsDashboard } from '@/features/stats'
import { canOpen, useCurrentTenant } from '@/features/tenants'
import { PaymentMethodCard } from '@/features/whatsapp-connection'
import { Button } from '@/shared/components/ui/button'

// Where to go next: those the member's role opens
const SECTIONS = [
  {
    to: '/chats',
    title: 'Chats',
    description: "Read and answer your clients' WhatsApp conversations.",
    action: 'Open chats',
  },
  {
    to: '/deals',
    title: 'Deals',
    description: 'Follow each chance of a sale from the first message to won or lost.',
    action: 'Open the board',
  },
  {
    to: '/whatsapp',
    title: 'WhatsApp number',
    description: "Connect your business's WhatsApp number through Meta.",
    action: 'Set up your number',
  },
  {
    to: '/templates',
    title: 'Message templates',
    description: 'Create the messages Meta approves, to write to clients first or after 24 hours.',
    action: 'Manage templates',
  },
] as const

export function DashboardPage() {
  const tenant = useCurrentTenant()

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-10 overflow-y-auto p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-display">Welcome to Urpi</h1>
        <p className="text-body-lg text-muted-foreground">Your clients' WhatsApp conversations, in one place.</p>
      </header>
      <OnboardingChecklist />
      <PaymentMethodCard />
      <StatsDashboard />
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {SECTIONS.filter((section) => canOpen(tenant, section.to)).map((section) => (
          <section key={section.to} className="flex flex-col items-start gap-3">
            <h2 className="text-h3">{section.title}</h2>
            <p className="text-muted-foreground">{section.description}</p>
            <Button asChild>
              <Link to={section.to}>{section.action}</Link>
            </Button>
          </section>
        ))}
      </div>
    </div>
  )
}
