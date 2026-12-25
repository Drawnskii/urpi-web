import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { ClientAppointments, ClientOrders } from '@/features/bookings'
import { ClientChats } from '@/features/chats'
import { ClientEnrollments } from '@/features/classes'
import { ClientHeader, ClientProfileEditor, clientQueries } from '@/features/clients'
import { ClientDeals } from '@/features/deals'
import { ClientPayments } from '@/features/payments'
import { useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { t } from '@/shared/i18n'

const route = getRouteApi('/_app/clients/$clientId')

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

// One client: who they are, what the business keeps about them, and everything the business has with them
export function ClientPage() {
  const { clientId } = route.useParams()
  const { data: client } = useSuspenseQuery(clientQueries.detail(clientId))
  const modules = useCurrentTenant()?.modules ?? []

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6">
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" size="sm" className="self-start">
          <Link to="/clients" search={{ page: 1 }}>
            <ArrowLeftIcon aria-hidden="true" />
            {t('Clients')}
          </Link>
        </Button>
        <ClientHeader client={client} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Keyed: the page stays mounted between clients, and a draft must never follow to another */}
        <ClientProfileEditor key={client.id} client={client} />
        <div className="flex flex-col gap-4">
          <Section title={t('Chats')}>
            <ClientChats clientId={client.id} />
          </Section>
          {modules.includes('CRM') && (
            <Section title={t('Deals')}>
              <ClientDeals clientId={client.id} phoneNumber={client.phone_number} titled={false} />
            </Section>
          )}
          {modules.includes('ORDERS') && (
            <Section title={t('Orders')}>
              <ClientOrders clientId={client.id} />
            </Section>
          )}
          {modules.includes('APPOINTMENTS') && (
            <Section title={t('Appointments')}>
              <ClientAppointments clientId={client.id} />
            </Section>
          )}
          <Section title={t('Payments')}>
            <ClientPayments clientId={client.id} />
          </Section>
          {modules.includes('CLASSES') && (
            <Section title={t('Classes')}>
              <ClientEnrollments clientId={client.id} />
            </Section>
          )}
        </div>
      </div>
    </div>
  )
}
